
const USERS_KEY = 'dppe_users';
const CURRENT_USER_KEY = 'dppe_user';

// Get all registered users
export function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

// Register a new user
export function registerUser(name, email, password) {
    const users = getUsers();

    const existingUser = users.find(
        (user) => user.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
        return {
            success: false,
            message: 'This email is already registered.',
        };
    }

    const newUser = {
        id: Date.now(),
        name,
        email: email.toLowerCase(),
        password,
    };

    users.push(newUser);

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    return {
        success: true,
        message: 'Account created successfully.',
    };
}

// Login an existing user
export function loginUser(email, password) {
    const users = getUsers();

    const user = users.find(
        (user) =>
            user.email.toLowerCase() === email.toLowerCase() &&
            user.password === password
    );

    if (!user) {
        return null;
    }

    // Do not store the password as current user data
    const loggedInUser = {
        id: user.id,
        name: user.name,
        email: user.email,
    };

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(loggedInUser)
    );

    return loggedInUser;
}

// Get currently logged-in user
export function getCurrentUser() {
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);

    if (!savedUser) {
        return null;
    }

    try {
        return JSON.parse(savedUser);
    } catch {
        localStorage.removeItem(CURRENT_USER_KEY);
        return null;
    }
}

// Logout current user
export function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}
