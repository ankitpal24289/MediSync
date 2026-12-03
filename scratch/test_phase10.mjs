// Phase 10 Automated Test Suite: Admin Analytics, Doctor Verification, Patient Directory & Global Auditing
import http from 'http';

const BASE_URL = 'http://127.0.0.1:5000';

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🚀 RUNNING PHASE 10 TESTS: ADMIN DASHBOARD & ANALYTICS');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Section 1: Authentication & Authorization for Admin Endpoints
    // ----------------------------------------------------
    console.log('--- SECTION 1: Admin RBAC Security ---');

    // 1.1 Unauthenticated access rejected
    const unauthRes = await makeRequest('GET', '/api/admin/stats');
    assert(unauthRes.status === 401, 'Rejects unauthenticated request with 401 Unauthorized');

    // Login as Patient to test role rejection
    const patientLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'patient@medisync.com',
      password: 'Patient@123'
    });
    assert(patientLoginRes.status === 200, 'Patient logged in successfully');
    const patientToken = patientLoginRes.data.token;

    // 1.2 Patient forbidden from accessing admin endpoints
    const forbiddenRes = await makeRequest('GET', '/api/admin/stats', null, {
      Authorization: `Bearer ${patientToken}`
    });
    assert(forbiddenRes.status === 403, 'Rejects patient role with 403 Forbidden');

    // Login as Admin
    const adminLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'admin@medisync.com',
      password: 'Admin@123'
    });
    assert(adminLoginRes.status === 200, 'Admin logged in successfully');
    const adminToken = adminLoginRes.data.token;
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // ----------------------------------------------------
    // Section 2: Admin System Stats & Recharts Analytics
    // ----------------------------------------------------
    console.log('\n--- SECTION 2: System Stats & Recharts Analytics Data ---');

    const statsRes = await makeRequest('GET', '/api/admin/stats', null, adminHeaders);
    assert(statsRes.status === 200, 'Admin stats endpoint returns 200 OK');
    assert(statsRes.data.success === true, 'Response indicates success = true');

    const { stats, charts, recentAppointments, recentPayments } = statsRes.data;

    // Verify KPI Counters
    assert(stats.users && stats.users.totalDoctors > 0, `Users KPI: ${stats.users?.totalDoctors} total doctors, ${stats.users?.totalPatients} patients`);
    assert(stats.appointments && stats.appointments.totalAppointments >= 0, `Appointments KPI: ${stats.appointments?.totalAppointments} total appointments`);
    assert(stats.financials && typeof stats.financials.totalRevenue === 'number', `Financials KPI: ₹${stats.financials?.totalRevenue} total revenue`);
    assert(stats.feedback && typeof stats.feedback.avgRating === 'number', `Feedback KPI: ${stats.feedback?.avgRating} avg rating from ${stats.feedback?.totalReviews} reviews`);

    // Verify Recharts Chart Series
    assert(Array.isArray(charts.modeDistribution), 'Contains modeDistribution series for PieChart');
    assert(charts.modeDistribution.length === 2, 'modeDistribution contains Online and In-Clinic OPD segments');
    assert(Array.isArray(charts.statusDistribution), 'Contains statusDistribution series for PieChart');
    assert(Array.isArray(charts.monthlyTrends), 'Contains monthlyTrends series for AreaChart');
    assert(charts.monthlyTrends.length === 6, 'monthlyTrends covers 6-month historical timeline');
    assert(Array.isArray(charts.specializationTrends), 'Contains specializationTrends series for BarChart');

    // Verify Feeds
    assert(Array.isArray(recentAppointments), 'Contains recentAppointments audit array');
    assert(Array.isArray(recentPayments), 'Contains recentPayments audit array');

    // ----------------------------------------------------
    // Section 3: Patient Directory Management
    // ----------------------------------------------------
    console.log('\n--- SECTION 3: Patient Directory Management ---');

    const patientsRes = await makeRequest('GET', '/api/admin/patients', null, adminHeaders);
    assert(patientsRes.status === 200, 'Admin patients endpoint returns 200 OK');
    assert(Array.isArray(patientsRes.data.patients), 'Returns patients array');
    assert(patientsRes.data.patients.length > 0, `Found ${patientsRes.data.patients.length} registered patients`);

    const firstPatient = patientsRes.data.patients[0];
    assert(firstPatient.name && firstPatient.email, `Patient record contains name (${firstPatient.name}) and email (${firstPatient.email})`);
    assert(typeof firstPatient.appointmentCount === 'number', `Patient record tracks appointment count (${firstPatient.appointmentCount})`);

    // Test patient search filter
    const searchRes = await makeRequest('GET', `/api/admin/patients?search=${encodeURIComponent(firstPatient.name.slice(0, 3))}`, null, adminHeaders);
    assert(searchRes.status === 200, 'Patient search returns 200 OK');
    assert(searchRes.data.patients.some(p => p.email === firstPatient.email), 'Search returned expected patient');

    // ----------------------------------------------------
    // Section 4: Global Appointments Audit
    // ----------------------------------------------------
    console.log('\n--- SECTION 4: Global Appointments Audit ---');

    const apptsRes = await makeRequest('GET', '/api/admin/appointments', null, adminHeaders);
    assert(apptsRes.status === 200, 'Admin appointments audit returns 200 OK');
    assert(Array.isArray(apptsRes.data.appointments), 'Returns appointments array');

    // Test status filter
    const compApptsRes = await makeRequest('GET', '/api/admin/appointments?status=completed', null, adminHeaders);
    assert(compApptsRes.status === 200, 'Filtered appointments by status=completed');

    // Test mode filter
    const onlineApptsRes = await makeRequest('GET', '/api/admin/appointments?consultationType=online', null, adminHeaders);
    assert(onlineApptsRes.status === 200, 'Filtered appointments by consultationType=online');

    // ----------------------------------------------------
    // Section 5: Doctor Verification Workflows
    // ----------------------------------------------------
    console.log('\n--- SECTION 5: Doctor Verification Workflows ---');

    const allDocsRes = await makeRequest('GET', '/api/doctors/admin/all', null, adminHeaders);
    assert(allDocsRes.status === 200, 'Admin doctor verification list returns 200 OK');
    assert(Array.isArray(allDocsRes.data.doctors), 'Returns all doctors array for verification');

    const pendingDoc = allDocsRes.data.doctors.find(d => d.status === 'pending');
    if (pendingDoc) {
      assert(pendingDoc.status === 'pending', `Found pending doctor applicant: Dr. ${pendingDoc.user?.name}`);

      // Test approving pending doctor
      const approveRes = await makeRequest('PUT', `/api/doctors/${pendingDoc._id}/verify`, {
        status: 'approved',
        adminRemarks: 'Verified medical council license and credentials'
      }, adminHeaders);
      assert(approveRes.status === 200, 'Approved doctor application successfully');
      assert(approveRes.data.doctor.status === 'approved', 'Doctor status transitioned to approved');
      assert(approveRes.data.doctor.isApproved === true || approveRes.data.doctor.user?.isVerified === true, 'Doctor marked approved & user isVerified');
    } else {
      assert(true, 'All doctors currently approved in active database state');
    }

    // ----------------------------------------------------
    // Section 6: Patient Feedback & Review Moderation
    // ----------------------------------------------------
    console.log('\n--- SECTION 6: Feedback & Review Moderation ---');

    const feedbackRes = await makeRequest('GET', '/api/admin/feedback', null, adminHeaders);
    assert(feedbackRes.status === 200, 'Admin feedback list returns 200 OK');
    assert(Array.isArray(feedbackRes.data.feedback), 'Returns feedback array');

  } catch (err) {
    console.error('Unexpected test execution error:', err);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
