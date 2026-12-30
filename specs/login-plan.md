# Login Test Plan

## LOGIN-BLANK-001: Submit login form with blank email and password

**Preconditions**
- The Practice Software Testing application is available.
- The tester is signed out and has access to the login page.

**Test steps**
1. Open `https://practicesoftwaretesting.com/auth/login`.
2. Confirm the Email address and Password fields are blank.
3. Select the **Login** button without entering any values.

**Expected results**
- The login request is not submitted and the page remains on `/auth/login`.
- The Email address field is marked invalid.
- The text `Email is required` is displayed below the Email address field.
- The Password field is marked invalid.
- The text `Password is required` is displayed below the Password field.
- The user is not authenticated or redirected to an account page.
