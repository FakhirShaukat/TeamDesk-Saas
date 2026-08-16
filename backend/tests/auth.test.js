/**
 * Backend Authentication Tests for TeamDesk
 * 
 * This file contains Supertest-based tests for the authentication API endpoints
 */

import request from 'supertest';
import app from '../app.js'; // Adjust path if needed

/**
 * AUTHENTICATION API TESTS
 * ========================
 */

describe('Authentication API', () => {
  let authToken;
  let userId;

  /**
   * TEST 1: User Signup
   * -------------------
   */
  describe('POST /api/auth/signup', () => {
    it('should create a new user with valid data', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Test User',
          email: 'testuser@example.com',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('testuser@example.com');

      // Store token for subsequent tests
      authToken = response.headers['set-cookie']; // JWT is in cookie
      userId = response.body.data.user.id;
    });

    it('should fail with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with short password', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Test User',
          email: 'anotheruser@example.com',
          password: 'short',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('at least 8 characters');
    });

    it('should fail with duplicate email', async () => {
      // First user created in previous test
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Another User',
          email: 'testuser@example.com',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already registered');
    });

    it('should fail with missing name', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'newuser@example.com',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  /**
   * TEST 2: User Login
   * ------------------
   */
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('testuser@example.com');

      // Store token for subsequent tests
      authToken = response.headers['set-cookie'];
    });

    it('should fail with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'WrongPassword',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'TestPassword123',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail with missing email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'TestPassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with missing password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  /**
   * TEST 3: Get Current User
   * -------------------------
   */
  describe('GET /api/auth/me', () => {
    it('should get current user with valid token', async () => {
      // First login to get token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'TestPassword123',
        });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', loginResponse.headers['set-cookie']);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.email).toBe('testuser@example.com');
    });

    it('should fail without authentication token', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', 'token=invalid_token_here');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  /**
   * TEST 4: Forgot Password
   * -------------------------
   */
  describe('POST /api/auth/forgot-password', () => {
    it('should send reset email with valid email', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'testuser@example.com',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('password reset link has been sent');
    });

    it('should not reveal if email exists (security)', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'nonexistent@example.com',
        });

      // Should return success even if email doesn't exist (prevents email enumeration)
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should fail with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'invalid-email',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with missing email', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  /**
   * TEST 5: Reset Password with Token
   * -----------------------------------
   */
  describe('POST /api/auth/reset-password/:token', () => {
    let resetToken;

    beforeEach(async () => {
      // Get reset token by triggering forgot password
      // Note: In real tests, you'd need to extract the token from the email or database
      // For now, we'll use a placeholder
    });

    it('should reset password with valid token', async () => {
      // This test requires actual token from forgot password flow
      // Skipped in this example as it requires email interception
      // In real tests, extract token from database after forgot-password request
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password/invalid_token')
        .send({
          password: 'NewPassword123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired');
    });

    it('should fail with expired token', async () => {
      // Token expiration would need to be tested with time manipulation
      // or by creating an old token in the database
    });

    it('should fail with missing password', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password/some_token')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  /**
   * TEST 6: Google Login
   * --------------------
   */
  describe('POST /api/auth/google-login', () => {
    it('should fail without Google token', async () => {
      const response = await request(app)
        .post('/api/auth/google-login')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Google token is required');
    });

    it('should fail with invalid Google token', async () => {
      const response = await request(app)
        .post('/api/auth/google-login')
        .send({
          token: 'invalid_google_token',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    // Note: Testing with actual Google tokens would require mocking the Google Auth Library
    // or using a real token from Google OAuth flow
  });

  /**
   * TEST 7: Logout
   * ---------------
   */
  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      const response = await request(app)
        .post('/api/auth/logout');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Logged out successfully');

      // Token cookie should be cleared
      const setCookieHeaders = response.headers['set-cookie'];
      expect(setCookieHeaders).toBeDefined();
      expect(setCookieHeaders[0]).toContain('token=;');
    });
  });

  /**
   * TEST 8: Authentication Middleware
   * -----------------------------------
   */
  describe('Authentication Middleware', () => {
    it('should prevent access to protected routes without token', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should allow access to protected routes with valid token', async () => {
      // First login to get token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'TestPassword123',
        });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', loginResponse.headers['set-cookie']);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

/**
 * HOW TO RUN TESTS
 * ================
 * 
 * 1. Make sure MongoDB is running
 * 2. Run: npm test
 * 3. Or run specific test: npm test -- --testNamePattern="User Signup"
 * 
 * NOTES:
 * - Tests may need cleanup between runs (clear test database)
 * - Google token tests require mocking or real tokens
 * - Reset password token test requires extracting token from email/database
 */
