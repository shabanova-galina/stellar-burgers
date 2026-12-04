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
import type { TOrder, TIngredient } from '@utils-types';

describe('constructorReducer: synchronous actions', () => {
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
    type: 'main',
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
    _id: '690',
    name: 'flower',
    type: 'main',
    proteins: 5,
    fat: 5,
    carbohydrates: 10,
    calories: 5,
    price: 5,
    image: '',
    image_large: '',
    image_mobile: '',
  };

  test('should add filling (type: main) to constructor on addItem', () => {
    const action = addItem(ingredientItem);
    const newState = constructorReducer(initialState, action);

    expect(newState.constructorItems.bun).toBeNull();
    expect(newState.constructorItems.ingredients).toHaveLength(1);
    expect(newState.constructorItems.ingredients[0].name).toBe(ingredientItem.name);
  });

  test('should add bun (type: bun) to constructor on addItem', () => {
    const action = addItem(bunItem);
    const newState = constructorReducer(initialState, action);

    expect(newState.constructorItems.bun).not.toBeNull();
    expect(newState.constructorItems.bun?.name).toBe(bunItem.name);
    expect(newState.constructorItems.bun?.type).toBe('bun');
    expect(newState.constructorItems.ingredients).toHaveLength(0);
    expect(newState.constructorItems.bun?.id).toBeDefined();
  });

  test('should remove filling by id and keep remaining ingredients on removeItem', () => {
    const remainingIngredient = { ...ingredientItemSecond, id: '600' };
    const stateWithIngredients: TConstructorSliceState = {
      ...initialState,
      constructorItems: {
        bun: null,
        ingredients: [{ ...ingredientItem, id: '500' }, remainingIngredient],
      },
    };
    const action = removeItem('500');
    const newState = constructorReducer(stateWithIngredients, action);

    expect(newState.constructorItems.ingredients).toHaveLength(1);
    expect(newState.constructorItems.ingredients).toEqual([remainingIngredient]);
  });

  test('should remove bun by id on removeItem', () => {
    const initialIngredients = [
      { ...ingredientItem, id: '500' },
      { ...ingredientItemSecond, id: '600' },
    ];
    const stateWithBun: TConstructorSliceState = {
      ...initialState,
      constructorItems: {
        bun: { ...bunItem, id: '999' },
        ingredients: initialIngredients,
      },
    };
    const action = removeItem('999');
    const newState = constructorReducer(stateWithBun, action);

    expect(newState.constructorItems.bun).toBeNull();
    expect(newState.constructorItems.ingredients).toEqual(initialIngredients);
  });

  test('should reset orderModalData on clearOrder', () => {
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

  test('should reorder ingredients on moveIngredient', () => {
    const ingredientItemFirst: TIngredient = {
      _id: '666',
      name: 'star',
      type: 'main',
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
      type: 'main',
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
      type: 'main',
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
          { ...ingredientItemFirst, id: '5' },
          { ...ingredientItemSecond, id: '6' },
          { ...ingredientItemThird, id: '7' },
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

describe('constructorReducer: asynchronous actions', () => {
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
        id: '1060',
      },
      ingredients: [
        {
          _id: '456',
          name: 'Cheese',
          type: 'main',
          proteins: 5,
          fat: 5,
          carbohydrates: 10,
          calories: 5,
          price: 5,
          image: '',
          image_large: '',
          image_mobile: '',
          id: '1043',
        },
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
    const stateWithPendingRequest: TConstructorSliceState = {
      ...initialState,
      orderRequest: true,
    };
    const action = createOrder.fulfilled(testOrder, '', ['']);
    const newState = constructorReducer(stateWithPendingRequest, action);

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

  test('should set orderRequest to false on createOrder.rejected', () => {
    const pendingState: TConstructorSliceState = {
      ...initialState,
      orderRequest: true,
    };
    const mockError = new Error('Network error');
    const action = createOrder.rejected(mockError, '', ['']);
    const newState = constructorReducer(pendingState, action);

    expect(newState.orderRequest).toBe(false);
  });
});
