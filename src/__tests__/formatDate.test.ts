import { describe, it, expect } from 'vitest';
import { formatDate } from '../formatDate';

describe('日期格式化函数', () => {
  // 2023-06-15 14:30:45（本地时间，周四，第 2 季度）
  const date = new Date(2023, 5, 15, 14, 30, 45);
  const withMs = (ms: number) => new Date(2023, 5, 15, 14, 30, 45, ms);

  describe('占位符大小写', () => {
    it('应该支持小写 yyyy-MM-dd 写法', () => {
      expect(formatDate(date, 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
    });

    it('应该支持文档中的大写 YYYY-MM-DD 写法', () => {
      expect(formatDate(date, 'YYYY-MM-DD HH:mm:ss')).toBe('2023-06-15 14:30:45');
      expect(formatDate(date, 'YYYY-MM-DD')).toBe('2023-06-15');
    });

    it('应该支持两位年份', () => {
      expect(formatDate(date, 'yy-MM-DD')).toBe('23-06-15');
      expect(formatDate(date, 'YY-MM-DD')).toBe('23-06-15');
    });

    it('应该支持不补零的 M/d/D/H/m/s 占位符', () => {
      const d = new Date(2023, 0, 5, 3, 7, 9);
      expect(formatDate(d, 'yyyy-M-d H:m:s')).toBe('2023-1-5 3:7:9');
      expect(formatDate(d, 'yyyy-M-D H:m:s')).toBe('2023-1-5 3:7:9');
    });

    it('月份、时分秒不足两位时应该前补 0', () => {
      const d = new Date(2023, 0, 5, 3, 7, 9);
      expect(formatDate(d, 'yyyy-MM-dd HH:mm:ss')).toBe('2023-01-05 03:07:09');
    });
  });

  describe('毫秒占位符', () => {
    it('S 应该输出完整毫秒数', () => {
      expect(formatDate(withMs(123), 'yyyy-MM-dd HH:mm:ss.S')).toBe('2023-06-15 14:30:45.123');
    });

    it('SS/SSS 应该被整体替换，不残留 S 字面量', () => {
      expect(formatDate(withMs(123), 'yyyy-MM-dd HH:mm:ss.SS')).toBe('2023-06-15 14:30:45.123');
      expect(formatDate(withMs(123), 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2023-06-15 14:30:45.123');
    });

    it('毫秒不足位数时应该前补 0', () => {
      expect(formatDate(withMs(5), 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2023-06-15 14:30:45.005');
      expect(formatDate(withMs(5), 'yyyy-MM-dd HH:mm:ss.SS')).toBe('2023-06-15 14:30:45.05');
      expect(formatDate(withMs(5), 'yyyy-MM-dd HH:mm:ss.S')).toBe('2023-06-15 14:30:45.5');
      expect(formatDate(withMs(42), 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2023-06-15 14:30:45.042');
    });

    it('毫秒占位符不应该影响小写秒占位符', () => {
      expect(formatDate(withMs(123), 'HH:mm:ss')).toBe('14:30:45');
    });
  });

  describe('其它占位符', () => {
    it('应该正确处理 12 小时制与 24 小时制', () => {
      expect(formatDate(date, 'hh:mm:ss')).toBe('02:30:45');
      expect(formatDate(date, 'HH:mm:ss')).toBe('14:30:45');
      // 0 点与 12 点在 12 小时制下均为 12
      expect(formatDate(new Date(2023, 5, 15, 0, 0, 0), 'h')).toBe('12');
      expect(formatDate(new Date(2023, 5, 15, 12, 0, 0), 'h')).toBe('12');
    });

    it('应该正确处理季度', () => {
      expect(formatDate(date, 'yyyy年q季度')).toBe('2023年2季度');
      expect(formatDate(new Date(2023, 11, 15), 'q')).toBe('4');
    });

    it('应该正确处理星期', () => {
      expect(formatDate(date, 'E')).toBe('四');
      expect(formatDate(date, 'EE')).toBe('周四');
      expect(formatDate(date, 'EEE')).toBe('星期四');
    });
  });

  describe('字符串入参', () => {
    it('应该支持 - 与 . 分隔的日期字符串', () => {
      expect(formatDate('2023-06-15 14:30:45', 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
      expect(formatDate('2023.06.15', 'yyyy-MM-dd')).toBe('2023-06-15');
    });

    it('应该支持 / 分隔的日期字符串', () => {
      expect(formatDate('2023/06/15', 'yyyy-MM-dd')).toBe('2023-06-15');
      expect(formatDate('2023/06/15 14:30:45', 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
    });

    it('应该支持无分隔符的数字日期', () => {
      expect(formatDate('20230615', 'yyyy-MM-dd')).toBe('2023-06-15');
      expect(formatDate('20230615 14:30:45', 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
    });

    it('应该支持 14 位与 17 位纯数字时间串', () => {
      expect(formatDate('20230615143045', 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
      expect(formatDate('20230615143045123', 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2023-06-15 14:30:45.123');
    });

    it('长度不完整的数字串不应该被误解析，应该抛出错误', () => {
      expect(() => formatDate('2023061514')).toThrow('无效的日期参数');
    });

    it('应该支持不带时区的 ISO 8601 字符串（按本地时间）', () => {
      expect(formatDate('2023-06-15T14:30:45', 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
      expect(formatDate('2023-06-15T14:30:45.123', 'yyyy-MM-dd HH:mm:ss.SSS')).toBe('2023-06-15 14:30:45.123');
    });

    it('带时区的 ISO 8601 字符串应该按引擎规则换算为本地时间', () => {
      const utc = '2023-06-15T14:30:45.123Z';
      const offset = '2023-06-15T14:30:45+08:00';
      const fmt = 'yyyy-MM-dd HH:mm:ss.SSS';
      expect(formatDate(utc, fmt)).toBe(formatDate(new Date(utc), fmt));
      expect(formatDate(offset, fmt)).toBe(formatDate(new Date(offset), fmt));
    });

    it('无效的日期字符串应该抛出错误', () => {
      expect(() => formatDate('not a date')).toThrow('无效的日期参数');
    });
  });

  describe('其它入参类型', () => {
    it('应该支持时间戳入参', () => {
      expect(formatDate(date.getTime(), 'yyyy-MM-dd HH:mm:ss')).toBe('2023-06-15 14:30:45');
    });

    it('不传格式时默认使用 yyyy-MM-dd HH:mm:ss', () => {
      expect(formatDate(date)).toBe('2023-06-15 14:30:45');
    });

    it('无效的 Date 对象应该抛出错误', () => {
      expect(() => formatDate(new Date('invalid'))).toThrow('无效的日期参数');
    });
  });
});
