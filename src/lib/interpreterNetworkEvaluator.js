export const evaluatorStatusOptions = ['Yes', 'No'];
export const evaluationServicesOptions = ['Yes', 'No', "Let's discuss"];

export function evaluatorResponses({ isInterpreterEvaluator, interpreterEvaluatorExperience, interpreterEvaluationServicesInterest }) {
  const status = evaluatorStatusOptions.includes(isInterpreterEvaluator) ? isInterpreterEvaluator : '';
  if (status !== 'Yes') return { isInterpreterEvaluator: status };
  return {
    isInterpreterEvaluator: status,
    interpreterEvaluatorExperience: interpreterEvaluatorExperience.trim(),
    interpreterEvaluationServicesInterest: evaluationServicesOptions.includes(interpreterEvaluationServicesInterest)
      ? interpreterEvaluationServicesInterest : '',
  };
}
