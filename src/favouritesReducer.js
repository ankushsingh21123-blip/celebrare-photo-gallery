export function favouritesReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE': {
      const next = { ...state };
      if (next[action.id]) {
 
        delete next[action.id];
      } else {
        next[action.id] = true;
      }
      return next;
    }
    case 'INIT':
      return Object.fromEntries(action.ids.map((id) => [id, true]));
    default:
      return state;
  }
}

