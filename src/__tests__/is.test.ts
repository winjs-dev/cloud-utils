import { describe, it, expect } from 'vitest';
import {
  is,
  isDef,
  isUnDef,
  isObject,
  isDate,
  isNull,
  isNullAndUnDef,
  isNullOrUnDef,
  isNumber,
  isPromise,
  isString,
  isFunction,
  isBoolean,
  isRegExp,
  isArray,
  isElement,
  isMap
} from '../is';

// 模拟真实 DOM 元素：Object.prototype.toString.call() 返回 [object HTMLXxxElement]，
// 与浏览器 / jsdom 中的表现一致。旧实现基于 isObject（只认 [object Object]）判定，
// 正是因为这个 toString 标签导致真实 DOM 元素被误判为 false。
function createElementLike(tagName: string, toStringTag: string) {
  return { nodeType: 1, tagName, [Symbol.toStringTag]: toStringTag };
}

describe('类型判断函数', () => {
  describe('isNullAndUnDef / isNullOrUnDef', () => {
    it('null 与 undefined 应该判定为真', () => {
      expect(isNullAndUnDef(null)).toBe(true);
      expect(isNullAndUnDef(undefined)).toBe(true);
      expect(isNullOrUnDef(null)).toBe(true);
      expect(isNullOrUnDef(undefined)).toBe(true);
    });

    it('其它空值（空串、0、false、NaN）不应该判定为 null 或 undefined', () => {
      for (const val of ['', 0, false, NaN, {}, []]) {
        expect(isNullAndUnDef(val)).toBe(false);
        expect(isNullOrUnDef(val)).toBe(false);
      }
    });

    it('两者语义应该保持一致', () => {
      for (const val of [null, undefined, '', 0, false, {}, 'a']) {
        expect(isNullAndUnDef(val)).toBe(isNullOrUnDef(val));
      }
    });
  });

  describe('isElement', () => {
    it('真实 DOM 元素（toString 为 [object HTMLXxxElement]）应该判定为真', () => {
      const div = createElementLike('DIV', 'HTMLDivElement');
      // 前置条件：确认模拟对象与真实 DOM 一致，且不会被 isObject 当作普通对象
      expect(Object.prototype.toString.call(div)).toBe('[object HTMLDivElement]');
      expect(isObject(div)).toBe(false);
      expect(isElement(div)).toBe(true);
    });

    it('SVG 元素应该判定为真', () => {
      expect(isElement(createElementLike('svg', 'SVGSVGElement'))).toBe(true);
    });

    it('带 tagName 的对象应该判定为真（鸭子类型）', () => {
      expect(isElement({ tagName: 'SPAN' })).toBe(true);
    });

    it('null、基础类型、数组与普通对象应该判定为假', () => {
      expect(isElement(null)).toBe(false);
      expect(isElement(undefined)).toBe(false);
      expect(isElement({})).toBe(false);
      expect(isElement([])).toBe(false);
      expect(isElement('div')).toBe(false);
      expect(isElement(123)).toBe(false);
      expect(isElement(() => {})).toBe(false);
    });
  });

  describe('其它类型判断', () => {
    it('is', () => {
      expect(is([], 'Array')).toBe(true);
      expect(is({}, 'Object')).toBe(true);
      expect(is('', 'String')).toBe(true);
    });

    it('isDef / isUnDef', () => {
      expect(isDef(undefined)).toBe(false);
      expect(isDef(null)).toBe(true);
      expect(isDef('')).toBe(true);
      expect(isUnDef(undefined)).toBe(true);
      expect(isUnDef(null)).toBe(false);
      expect(isUnDef('')).toBe(false);
    });

    it('isObject', () => {
      expect(isObject({})).toBe(true);
      expect(isObject([])).toBe(false);
      expect(isObject(null)).toBe(false);
    });

    it('isNull', () => {
      expect(isNull(null)).toBe(true);
      expect(isNull(undefined)).toBe(false);
      expect(isNull('')).toBe(false);
    });

    it('isDate', () => {
      expect(isDate(new Date())).toBe(true);
      expect(isDate('2024-01-01')).toBe(false);
    });

    it('isNumber / isString / isBoolean', () => {
      expect(isNumber(123)).toBe(true);
      expect(isNumber('123')).toBe(false);
      expect(isNumber(NaN)).toBe(true);
      expect(isString('')).toBe(true);
      expect(isString(123)).toBe(false);
      expect(isBoolean(true)).toBe(true);
      expect(isBoolean(1)).toBe(false);
    });

    it('isFunction / isRegExp', () => {
      expect(isFunction(() => {})).toBe(true);
      expect(isFunction({})).toBe(false);
      expect(isRegExp(/test/)).toBe(true);
      expect(isRegExp('test')).toBe(false);
    });

    it('isArray / isMap', () => {
      expect(isArray([])).toBe(true);
      expect(isArray({})).toBe(false);
      expect(isMap(new Map())).toBe(true);
      expect(isMap({})).toBe(false);
    });

    it('isPromise', () => {
      // 真实 Promise 的 toString 为 [object Promise]，不能依赖 isObject 判定
      expect(Object.prototype.toString.call(new Promise(() => {}))).toBe('[object Promise]');
      expect(isPromise(new Promise(() => {}))).toBe(true);
      expect(isPromise(Promise.resolve(1))).toBe(true);
      expect(isPromise((async () => {})())).toBe(true);
      expect(isPromise({})).toBe(false);
      expect(isPromise({ then: () => {}, catch: () => {} })).toBe(false);
      expect(isPromise(null)).toBe(false);
    });
  });
});
