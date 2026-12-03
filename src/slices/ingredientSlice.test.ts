import { ingredientReducer, getIngredients } from '@/slices/ingredientSlice';
import { expect, test, describe } from '@jest/globals';

import type { TIngredient } from '@/utils/types';

describe('ingredients reducer', () => {
  const initialState = {
    data: [],
    isLoading: false,
    error: null,
  };

  test('should return initial state for unknown action', () => {
    const unknownAction = { type: 'UNKNOWN' };
    const newState = ingredientReducer(undefined, unknownAction);

    expect(newState).toEqual(initialState);
  });

  test('should update data and set isLoading to false on fulfilled', () => {
    const mockData = [{ name: 'Булочка', _id: '1' }] as TIngredient[];
    const action = getIngredients.fulfilled(mockData, '');
    const newState = ingredientReducer(initialState, action);

    expect(newState.data).toEqual(mockData);
    expect(newState.isLoading).toBe(false);
    expect(newState.error).toBeNull();
  });

  test('should set isLoading to true on pending', () => {
    const action = getIngredients.pending('');
    const newState = ingredientReducer(initialState, action);

    expect(newState.isLoading).toBe(true);
    expect(newState.data).toEqual([]);
    expect(newState.error).toBeNull();
  });

  test('should update error and set isLoading to false on rejected', () => {
    const mockError = new Error('Network error');
    const action = getIngredients.rejected(mockError, '');
    const newState = ingredientReducer(initialState, action);

    expect(newState.isLoading).toBe(false);
    expect(newState.data).toEqual([]);
    expect(newState.error?.message).toBe(mockError.message);
  });
});
