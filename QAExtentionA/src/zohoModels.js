// src/zohoModels.js

// --- User и UserManager ---
export class User {
    constructor({ user_id, user_name, role, email }) {
        this.user_id = user_id;
        this.user_name = user_name;
        this.role = role;
        this.email = email;
    }
}

export class UserManager {
    constructor() {
        this.users = [];
    }

    add_user(user_id, user_name, role, email) {
        this.users.push(new User({ user_id, user_name, role, email }));
    }

    get_user_by_id(user_id) {
        return this.users.find(u => u.user_id == user_id) || null;
    }

    get_user_by_name(user_name) {
        return this.users.find(u => u.user_name === user_name) || null;
    }

    load_users(users_data) {
        this.users = users_data.map(data => new User(data));
    }
}

// --- TaskStatus и TaskStatusManager ---
export class TaskStatus {
    constructor({ status_id, status_name, is_default_value, sequence, status_color_hexcode, is_closed }) {
        this.status_id = status_id;
        this.status_name = status_name;
        this.is_default_value = is_default_value;
        this.sequence = sequence;
        this.status_color_hexcode = status_color_hexcode;
        this.is_closed = is_closed;
    }
}

export class TaskStatusManager {
    constructor() {
        this.statuses = [];
    }

    add_status(status_id, status_name, is_default_value, sequence, status_color_hexcode, is_closed) {
        this.statuses.push(new TaskStatus({ status_id, status_name, is_default_value, sequence, status_color_hexcode, is_closed }));
    }

    get_status_by_id(status_id) {
        return this.statuses.find(s => s.status_id == status_id) || null;
    }

    get_status_by_name(status_name) {
        return this.statuses.find(s => s.status_name === status_name) || null;
    }

    load_statuses(statuses_data) {
        this.statuses = statuses_data.map(data => new TaskStatus(data));
    }
}

// --- DefectStatus и DefectStatusManager ---
export class DefectStatus {
    constructor({ sequence, status_id, status_name, is_default, is_closed }) {
        this.sequence = sequence;
        this.status_id = status_id;
        this.status_name = status_name;
        this.is_default = is_default;
        this.is_closed = is_closed;
    }
}

export class DefectStatusManager {
    constructor() {
        this.statuses = [];
    }

    add_status(status_id, status_name, is_default, sequence, is_closed) {
        this.statuses.push(new DefectStatus({ status_id, status_name, is_default, sequence, is_closed }));
    }

    get_status_by_id(status_id) {
        return this.statuses.find(s => s.status_id == status_id) || null;
    }

    get_status_by_name(status_name) {
        return this.statuses.find(s => s.status_name === status_name) || null;
    }

    load_statuses(statuses_data) {
        this.statuses = statuses_data.map(data => new DefectStatus(data));
    }
}