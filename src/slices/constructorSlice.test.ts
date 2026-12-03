import {
  constructorReducer,
  createOrder,
  addItem,
  removeItem,
  clearOrder,
  moveIngredient,
} from '@/slices/constructorSlice';
import { expect, test, describe } from '@jest/globals';

import type { TConstructorSliceState } from '@/slices/constructorSlice';
import type { TOrder, TIngredient, TConstructorIngredient } from '@utils-types';

describe('constructor reducer: синхронные операции', () => {
  const initialState: TConstructorSliceState = {
    constructorItems: {
      bun: null,
      ingredients: [],
    },
    orderRequest: false,
    orderModalData: null,
  };

  const bunItem: TIngredient = {
    _id: '999',
    name: 'Булочка классическая',
    type: 'bun',
    proteins: 10,
    fat: 5,
    carbohydrates: 40,
    calories: 250,
    price: 50,
    image: '',
    image_large: '',
    image_mobile: '',
  };

  const ingredientItem: TIngredient = {
    _id: '123',
    name: 'cloud',
    type: 'ingredient',
    proteins: 5,
    fat: 5,
    carbohydrates: 10,
    calories: 5,
    price: 5,
    image: '',
    image_large: '',
    image_mobile: '',
  };

  test('тестируем редюсер addItem: добавление начинки (type: ingredient)', () => {
    const action = addItem(ingredientItem);
    const newState = constructorReducer(initialState, action);

    expect(newState.constructorItems.bun).toBeNull();
    expect(newState.constructorItems.ingredients).toHaveLength(1);
    expect(newState.constructorItems.ingredients[0].name).toBe(ingredientItem.name);
  });

  test('тестируем редюсер addItem: добавление булочки (type: bun)', () => {
    const action = addItem(bunItem);
    const newState = constructorReducer(initialState, action);

    expect(newState.constructorItems.bun).not.toBeNull();
    expect(newState.constructorItems.bun?.name).toBe(bunItem.name);
    expect(newState.constructorItems.bun?.type).toBe('bun');
    expect(newState.constructorItems.ingredients).toHaveLength(0);
    expect(newState.constructorItems.bun?.id).toBeDefined();
  });

  test('тестируем редюсер removeItem', () => {
    const stateWithOneIngredient: TConstructorSliceState = {
      ...initialState,
      constructorItems: {
        bun: null,
        ingredients: [{ ...ingredientItem, id: '567' } as TConstructorIngredient],
      },
    };
    const idToRemove = '567';
    const action = removeItem(idToRemove);
    const newState = constructorReducer(stateWithOneIngredient, action);

    expect(newState.constructorItems.ingredients).toHaveLength(0);
    expect(newState.constructorItems.bun).toBeNull();
  });

  test('тестируем редюсер clearOrder', () => {
    const testOrder: TOrder = {
      _id: '045',
      status: 'done',
      name: 'burger',
      createdAt: '',
      updatedAt: '',
      number: 1,
      ingredients: ['meat'],
    };
    const stateWithOneOrder: TConstructorSliceState = {
      ...initialState,
      orderModalData: testOrder,
    };
    const action = clearOrder();
    const newState = constructorReducer(stateWithOneOrder, action);

    expect(newState.orderModalData).toBeNull();
  });

  test('тестируем редюсер moveIngredient', () => {
    const ingredientItemFirst: TIngredient = {
      _id: '666',
      name: 'star',
      type: 'ingredient',
      proteins: 5,
      fat: 5,
      carbohydrates: 10,
      calories: 5,
      price: 5,
      image: '',
      image_large: '',
      image_mobile: '',
    };
    const ingredientItemSecond: TIngredient = {
      _id: '444',
      name: 'moon',
      type: 'ingredient',
      proteins: 5,
      fat: 5,
      carbohydrates: 10,
      calories: 5,
      price: 5,
      image: '',
      image_large: '',
      image_mobile: '',
    };
    const ingredientItemThird: TIngredient = {
      _id: '555',
      name: 'star',
      type: 'ingredient',
      proteins: 5,
      fat: 5,
      carbohydrates: 10,
      calories: 5,
      price: 5,
      image: '',
      image_large: '',
      image_mobile: '',
    };
    const initialStateWithItems: TConstructorSliceState = {
      ...initialState,
      constructorItems: {
        ingredients: [
          { ...ingredientItemFirst, id: '5' } as TConstructorIngredient,
          { ...ingredientItemSecond, id: '6' } as TConstructorIngredient,
          { ...ingredientItemThird, id: '7' } as TConstructorIngredient,
        ],
        bun: null,
      },
    };
    const action = moveIngredient({ fromIndex: 0, toIndex: 1 });
    const newState = constructorReducer(initialStateWithItems, action);

    expect(newState.constructorItems.ingredients).toHaveLength(3);
    expect(newState.constructorItems.ingredients[0]?.id).toBe('6');
    expect(newState.constructorItems.ingredients[1]?.id).toBe('5');
    expect(newState.constructorItems.ingredients[2]?.id).toBe('7');
  });
});

describe('constructor reducer: асинхронные операции', () => {
  const initialState: TConstructorSliceState = {
    constructorItems: {
      bun: {
        _id: '123',
        name: 'Bun',
        type: 'bun',
        proteins: 10,
        fat: 5,
        carbohydrates: 40,
        calories: 250,
        price: 50,
        image: '',
        image_large: '',
        image_mobile: '',
      } as TConstructorIngredient,
      ingredients: [
        {
          _id: '456',
          name: 'Cheese',
          type: 'ingredient',
          proteins: 5,
          fat: 5,
          carbohydrates: 10,
          calories: 5,
          price: 5,
          image: '',
          image_large: '',
          image_mobile: '',
        } as TConstructorIngredient,
      ],
    },
    orderRequest: false,
    orderModalData: null,
  };
  const testOrder: TOrder = {
    _id: '045',
    status: 'done',
    name: 'burger',
    createdAt: '',
    updatedAt: '',
    number: 1,
    ingredients: ['meat'],
  };

  test('should return initial state for unknown action', () => {
    const expectedInitialState: TConstructorSliceState = {
      constructorItems: {
        bun: null,
        ingredients: [],
      },
      orderRequest: false,
      orderModalData: null,
    };
    const unknownAction = { type: 'UNKNOWN' };
    const newState = constructorReducer(undefined, unknownAction);

    expect(newState).toEqual(expectedInitialState);
  });

  test('should update orderModalData, set orderRequest to false, set constructorItems as initial on fulfilled', () => {
    const action = createOrder.fulfilled(testOrder, '', ['']);
    const newState = constructorReducer(initialState, action);

    expect(newState.orderModalData).toEqual(testOrder);
    expect(newState.orderRequest).toBe(false);
    expect(newState.constructorItems.ingredients).toEqual([]);
    expect(newState.constructorItems.bun).toBeNull();
  });

  test('should orderRequest to true on pending', () => {
    const action = createOrder.pending('', ['']);
    const newState = constructorReducer(initialState, action);

    expect(newState.orderRequest).toBe(true);
  });

  test('should something on rejected', () => {
    const mockError = new Error('Network error');
    const action = createOrder.rejected(mockError, '', ['']);
    const newState = constructorReducer(initialState, action);

    expect(newState.orderRequest).toBe(false);
  });
});
