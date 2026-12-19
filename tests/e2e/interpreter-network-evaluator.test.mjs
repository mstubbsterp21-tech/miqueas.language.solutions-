import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluatorResponses, evaluatorStatusOptions, evaluationServicesOptions } from '../../src/lib/interpreterNetworkEvaluator.js';

const values = {
  isInterpreterEvaluator: 'Yes',
  interpreterEvaluatorExperience: '  Scored recorded ASL samples.  ',
  interpreterEvaluationServicesInterest: "Let's discuss",
};

test('offers exactly the requested evaluator and contracted-work choices', () => {
  assert.deepEqual(evaluatorStatusOptions, ['Yes', 'No']);
  assert.deepEqual(evaluationServicesOptions, ['Yes', 'No', "Let's discuss"]);
});

test('includes the evaluator follow-ups when Yes is selected', () => {
  assert.deepEqual(evaluatorResponses(values), {
    ...values,
    interpreterEvaluatorExperience: 'Scored recorded ASL samples.',
  });
});

test('omits hidden follow-up answers even when they are stale', () => {
  assert.deepEqual(evaluatorResponses({ ...values, isInterpreterEvaluator: 'No' }), { isInterpreterEvaluator: 'No' });
  assert.deepEqual(evaluatorResponses({ ...values, isInterpreterEvaluator: '' }), { isInterpreterEvaluator: '' });
});
