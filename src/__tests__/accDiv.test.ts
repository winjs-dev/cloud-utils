import { describe, it, expect, vi, afterEach } from 'vitest';
import { accDiv } from '../accDiv';

describe('精确除法函数', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('整数入参不应该打印 console.error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(accDiv(10, 3)).toBe(3.3333333333333335);
    expect(accDiv(100, 10)).toBe(10);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('浮点数入参应该避免精度丢失', () => {
    expect(accDiv(0.3, 0.1)).toBe(3);
    expect(accDiv(1.21, 1.1)).toBe(1.1);
    expect(accDiv(0.2, 0.3)).toBe(0.6666666666666666);
    expect(accDiv(1, 0.1)).toBe(10);
  });

  it('负数应该正确处理', () => {
    expect(accDiv(-1, 2)).toBe(-0.5);
    expect(accDiv(-0.3, 0.1)).toBe(-3);
    expect(accDiv(10, -3)).toBe(-3.3333333333333335);
  });
});
