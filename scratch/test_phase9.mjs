// Phase 9 Automated Test Suite: Smart Recommendations (Symptom-to-Specialty & Optimal Slots)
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
  console.log('🚀 RUNNING PHASE 9 TESTS: SMART RECOMMENDATIONS ENGINE');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Section 1: Symptom-to-Specialty Keyword/Rule-Based Engine
    // ----------------------------------------------------
    console.log('--- SECTION 1: Symptom-to-Specialty Matching ---');

    // 1.1 Neurology Matching
    const resNeuro = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'I have severe migraines and frequent headaches, also feeling dizzy'
    });
    assert(resNeuro.status === 200, 'Returns 200 OK for valid symptom query');
    assert(resNeuro.data.success === true, 'Response indicates success = true');
    assert(Array.isArray(resNeuro.data.matches), 'Returns matches array');
    assert(resNeuro.data.matches.length > 0, 'Found at least one matching specialty');
    
    const topMatchNeuro = resNeuro.data.matches[0];
    assert(topMatchNeuro.specialty === 'Neurology', `Top match is Neurology (got: ${topMatchNeuro?.specialty})`);
    assert(topMatchNeuro.matchedKeywords.some(k => k === 'migraine' || k === 'headache' || k === 'dizzy'), 'Matched expected keywords (migraine, headache, dizzy)');
    assert(topMatchNeuro.score > 0, `Match has positive confidence score (${topMatchNeuro.score})`);
    assert(resNeuro.data.disclaimer && resNeuro.data.disclaimer.includes('scheduling navigation'), 'Includes prominent non-diagnostic medical disclaimer');

    // 1.2 Cardiology Matching
    const resCardio = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'chest pain and shortness of breath with rapid heart palpitations'
    });
    assert(resCardio.status === 200, 'Returns 200 OK for cardiology query');
    const topMatchCardio = resCardio.data.matches[0];
    assert(topMatchCardio.specialty === 'Cardiology', `Top match is Cardiology (got: ${topMatchCardio?.specialty})`);
    assert(topMatchCardio.matchedKeywords.includes('chest pain'), 'Matched keyword "chest pain"');

    // 1.3 Dermatology Matching
    const resDerma = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'itchy skin rashes and severe acne outbreaks'
    });
    assert(resDerma.status === 200, 'Returns 200 OK for dermatology query');
    const topMatchDerma = resDerma.data.matches[0];
    assert(topMatchDerma.specialty === 'Dermatology', `Top match is Dermatology (got: ${topMatchDerma?.specialty})`);
    assert(topMatchDerma.matchedKeywords.some(k => k === 'skin' || k === 'rash' || k === 'acne'), 'Matched skin/rash/acne keywords');

    // 1.4 Orthopedics Matching
    const resOrtho = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'severe knee joint pain and back pain swelling'
    });
    assert(resOrtho.status === 200, 'Returns 200 OK for orthopedics query');
    const topMatchOrtho = resOrtho.data.matches[0];
    assert(topMatchOrtho.specialty === 'Orthopedics', `Top match is Orthopedics (got: ${topMatchOrtho?.specialty})`);

    // 1.5 Pediatrics Matching
    const resPedia = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'infant fever, pediatric cold, and child vaccination'
    });
    assert(resPedia.status === 200, 'Returns 200 OK for pediatrics query');
    const topMatchPedia = resPedia.data.matches[0];
    assert(topMatchPedia.specialty === 'Pediatrics', `Top match is Pediatrics (got: ${topMatchPedia?.specialty})`);

    // 1.6 General Physician Fallback for Vague Symptoms
    const resGeneral = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: 'feeling very tired and weak lately'
    });
    assert(resGeneral.status === 200, 'Returns 200 OK for fatigue query');
    const topMatchGeneral = resGeneral.data.matches[0];
    assert(topMatchGeneral.specialty === 'General Physician', `Top match is General Physician (got: ${topMatchGeneral?.specialty})`);

    // 1.7 Validation & Error handling
    const resEmpty = await makeRequest('POST', '/api/recommendations/specialties', {
      symptoms: '   '
    });
    assert(resEmpty.status === 400, 'Returns 400 for empty symptom query');

    console.log('\n--- SECTION 2: Smart Slot Recommendation Engine ---');

    // Get an existing doctor to test slot recommendations
    const docListRes = await makeRequest('GET', '/api/doctors');
    assert(docListRes.status === 200, 'Fetched doctors list');
    const doctors = docListRes.data.doctors || [];
    assert(doctors.length > 0, `Found ${doctors.length} doctors`);

    const testDoctor = doctors[0];
    const doctorId = testDoctor._id;

    // 2.1 Smart Slots with Morning preference
    const resMorningSlots = await makeRequest('GET', `/api/recommendations/smart-slots?doctorId=${doctorId}&preferredTime=morning`);
    assert(resMorningSlots.status === 200, 'Returns 200 OK for morning slot recommendations');
    assert(resMorningSlots.data.success === true, 'Response indicates success = true');
    assert(Array.isArray(resMorningSlots.data.recommendations), 'Returns recommendations array');
    
    if (resMorningSlots.data.recommendations.length > 0) {
      const bestSlot = resMorningSlots.data.recommendations[0];
      assert(bestSlot.label === 'Best Match', `First slot is labeled "Best Match" (got: ${bestSlot.label})`);
      assert(bestSlot.score >= 0, `Slot has score: ${bestSlot.score}`);
      assert(bestSlot.date && (bestSlot.startTime || bestSlot.time12), `Slot has valid date (${bestSlot.date}) and time (${bestSlot.time12 || bestSlot.startTime})`);
      assert(bestSlot.period === 'morning' || bestSlot.period === 'afternoon' || bestSlot.period === 'evening', 'Slot has valid period');
    }

    // 2.2 Smart Slots with Afternoon preference
    const resAfternoonSlots = await makeRequest('GET', `/api/recommendations/smart-slots?doctorId=${doctorId}&preferredTime=afternoon`);
    assert(resAfternoonSlots.status === 200, 'Returns 200 OK for afternoon slot recommendations');
    if (resAfternoonSlots.data.recommendations.length > 0) {
      assert(resAfternoonSlots.data.recommendations.length <= 3, 'Returns at most 3 optimal slots');
      const topLabel = resAfternoonSlots.data.recommendations[0].label;
      assert(topLabel === 'Best Match', `Top slot is labeled "Best Match"`);
    }

    // 2.3 Smart Slots with Evening preference
    const resEveningSlots = await makeRequest('GET', `/api/recommendations/smart-slots?doctorId=${doctorId}&preferredTime=evening`);
    assert(resEveningSlots.status === 200, 'Returns 200 OK for evening slot recommendations');

    // 2.4 Smart Slots Validation: Missing doctorId
    const resMissingDoc = await makeRequest('GET', '/api/recommendations/smart-slots?preferredTime=morning');
    assert(resMissingDoc.status === 400, 'Returns 400 for missing doctorId query param');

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
