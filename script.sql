create table categories
(
    id          int auto_increment
        primary key,
    name        varchar(50) not null,
    description text        null,
    constraint name
        unique (name)
);

create table roles
(
    id   int auto_increment
        primary key,
    name varchar(20) not null,
    constraint name
        unique (name)
);

create table users
(
    id         int auto_increment
        primary key,
    username   varchar(50)                         not null,
    password   varchar(100)                        not null,
    email      varchar(100)                        not null,
    full_name  varchar(100)                        null,
    role_id    int                                 not null,
    created_at timestamp default CURRENT_TIMESTAMP null,
    constraint username
        unique (username),
    constraint users_ibfk_1
        foreign key (role_id) references roles (id)
);

create table grievances
(
    id          int auto_increment
        primary key,
    title       varchar(200)                          not null,
    description text                                  not null,
    category_id int                                   not null,
    user_id     int                                   not null,
    status      varchar(20) default 'PENDING'         null,
    priority    varchar(20) default 'MEDIUM'          null,
    created_at  timestamp   default CURRENT_TIMESTAMP null,
    updated_at  timestamp   default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP,
    constraint grievances_ibfk_1
        foreign key (category_id) references categories (id),
    constraint grievances_ibfk_2
        foreign key (user_id) references users (id)
);

create table feedback
(
    id           int auto_increment
        primary key,
    grievance_id int                                 not null,
    user_id      int                                 not null,
    rating       int                                 null,
    comment      text                                null,
    is_satisfied tinyint(1)                          null,
    created_at   timestamp default CURRENT_TIMESTAMP null,
    constraint feedback_ibfk_1
        foreign key (grievance_id) references grievances (id),
    constraint feedback_ibfk_2
        foreign key (user_id) references users (id),
    check (`rating` between 1 and 5)
);

create index grievance_id
    on feedback (grievance_id);

create index user_id
    on feedback (user_id);

create index category_id
    on grievances (category_id);

create index user_id
    on grievances (user_id);

create table status_logs
(
    id           int auto_increment
        primary key,
    grievance_id int                                 not null,
    old_status   varchar(20)                         null,
    new_status   varchar(20)                         not null,
    updated_by   int                                 not null,
    remarks      text                                null,
    created_at   timestamp default CURRENT_TIMESTAMP null,
    constraint status_logs_ibfk_1
        foreign key (grievance_id) references grievances (id),
    constraint status_logs_ibfk_2
        foreign key (updated_by) references users (id)
);

create index grievance_id
    on status_logs (grievance_id);

create index updated_by
    on status_logs (updated_by);

create index role_id
    on users (role_id);


