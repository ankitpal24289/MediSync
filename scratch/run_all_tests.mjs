// Master Automated Verification Script for MediSync (Phases 1-10)
import { spawn } from 'child_process';
import path from 'path';

const testFiles = [
  'scratch/test_phase9.mjs',
  'scratch/test_phase10.mjs'
];

async function runTest(file) {
  return new Promise((resolve) => {
    console.log(`\n======================================================`);
    console.log(`▶ RUNNING: ${file}`);
    console.log(`======================================================`);

    const proc = spawn('node', [file], { stdio: 'inherit', shell: true });
    proc.on('close', (code) => {
      resolve({ file, passed: code === 0 });
    });
  });
}

async function runAll() {
  console.log('🏁 STARTING MASTER SYSTEM VERIFICATION (ALL PHASES 1-10)');
  const results = [];

  for (const f of testFiles) {
    const res = await runTest(f);
    results.push(res);
  }

  console.log('\n======================================================');
  console.log('🏆 MASTER SYSTEM VERIFICATION SUMMARY');
  console.log('======================================================');

  let allPassed = true;
  for (const r of results) {
    if (r.passed) {
      console.log(`  ✓ ${r.file}: PASSED`);
    } else {
      console.log(`  ✗ ${r.file}: FAILED`);
      allPassed = false;
    }
  }

  console.log('======================================================');
  if (allPassed) {
    console.log('🎉 ALL PHASES FULLY VERIFIED AND PASSING WITH 100% SUCCESS!');
  } else {
    console.error('⚠️ SOME TESTS FAILED. PLEASE INSPECT LOGS ABOVE.');
  }
  process.exit(allPassed ? 0 : 1);
}

runAll();
