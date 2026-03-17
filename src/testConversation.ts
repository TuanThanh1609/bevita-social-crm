// Test Script - Full workflow simulation
// Run with: npx ts-node src/testConversation.ts

import { intentRecognizer } from './ai/intentRecognizer';
import { responseGenerator, ConversationStep } from './ai/responseGenerator';
import mockDb from './db/mockDb';

interface SimState {
  step: ConversationStep;
  ageGroup: 'over_42' | 'under_42';
  data: Record<string, any>;
}

// Test scenarios
const scenarios = [
  {
    name: '🧪 Test: Complete workflow - Mụn',
    messages: [
      { text: 'Em bị mụn ẩn ở trán và má', expect: 'B0→B1' },
      { text: 'Em 32 tuổi, ở TP.HCM', expect: 'B1→B2' },
      { text: 'Dùng Sk-II và LRP', expect: 'B2→B3' },
      { text: 'Kinh đều, uống collagen', expect: 'B3→B4' },
      { text: '0935123456', expect: 'B4→B5 (phone collected)' },
      { text: 'Mức 2', expect: 'B5→B6 (complete)' }
    ]
  }
];

async function processMessage(state: SimState, text: string) {
  // 1. Detect intent
  const intent = intentRecognizer.recognize(text);

  // 2. Check for phone
  const phone = intentRecognizer.extractPhoneNumber(text);
  if (phone) state.data.phone = phone;

  // 3. Check for age
  const age = intentRecognizer.extractAge(text);
  if (age) {
    state.ageGroup = age > 42 ? 'over_42' : 'under_42';
    state.data.age = age;
  }

  // 4. Generate response
  responseGenerator.setAgeGroup(state.ageGroup);
  const response = responseGenerator.generate(state.step, text, intent);

  // 5. Print result
  console.log(`   Intent: ${intent.skinConcern || '-'} | ${intent.intent || '-'}`);
  console.log(`   Step: ${state.step} → ${response.step || state.step}`);
  console.log(`   Response: ${response.message.substring(0, 60)}...`);

  // 6. Advance step
  if (response.step && response.step !== state.step) {
    state.step = response.step;
  }

  return response;
}

async function runScenario(scenario: typeof scenarios[0]) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(scenario.name);
  console.log('='.repeat(60));

  const state: SimState = { step: 'B0', ageGroup: 'under_42', data: {} };

  for (const msg of scenario.messages) {
    console.log(`\n👤 Customer: "${msg.text}"`);
    await processMessage(state, msg.text);
  }

  console.log(`\n📊 Final state: step=${state.step}, phone=${state.data.phone || 'N/A'}`);
  return state;
}

async function main() {
  console.log('\n🚀 Full Workflow Test\n');

  for (const scenario of scenarios) {
    await runScenario(scenario);
  }

  console.log('\n✅ Test completed!');
}

main().catch(console.error);
