export const loggerMiddleware = (storeAPI) => (next) => (action) => {
  console.groupCollapsed(`[Redux Action] ${action.type}`);
  console.log("Payload:", action.payload);
  const result = next(action);
  console.log("Next State:", storeAPI.getState());
  console.groupEnd();
  return result;
};