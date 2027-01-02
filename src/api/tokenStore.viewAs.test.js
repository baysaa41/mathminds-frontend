import { describe, it, expect, beforeEach } from 'vitest';
import {
  getToken, getRefreshToken, getUser, setUser, setAccessToken, clearTokens,
  isViewAs, startViewAs,
} from './tokenStore.js';

describe('tokenStore «сурагчаар харах» горим', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('access_token', 'teacher-access');
    localStorage.setItem('refresh_token', 'teacher-refresh');
    localStorage.setItem('user', JSON.stringify({ id: 1, username: 'teacher' }));
  });

  it('view-as tab нь сурагчийн token-ийг ашиглаж, refresh-гүй', () => {
    startViewAs('student-access', { name: 'Сурагч' });
    expect(isViewAs()).toBe(true);
    expect(getToken()).toBe('student-access');
    expect(getRefreshToken()).toBeNull();
    setUser({ id: 2, username: 'student' });
    expect(getUser().username).toBe('student');
    // багшийнх хөндөгдөөгүй
    expect(JSON.parse(localStorage.getItem('user')).username).toBe('teacher');
  });

  it('view-as-аас гарах/logout нь багшийн нэвтрэлтийг устгахгүй', () => {
    startViewAs('student-access', {});
    setAccessToken('x');
    clearTokens();
    expect(isViewAs()).toBe(false);
    expect(getToken()).toBe('teacher-access');
    expect(localStorage.getItem('refresh_token')).toBe('teacher-refresh');
  });
});
