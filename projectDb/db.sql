CREATE DATABASE IF NOT EXISTS shop_db;
USE shop_db;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL
);

INSERT INTO products (name, price) VALUES
('Mechanical Keyboard', 2490.00),
('Wireless Mouse', 890.00);

create table users (
	id INT auto_increment primary key,
    name varchar(100) Not null,
    username varchar(100) not null,
    password varchar(255) not null
);

create table rooms (
	id INT auto_increment primary key,
    name varchar(100) Not null,
    user_id Int not null,
    room_code varchar(6) Not null unique,
    status enum('selecting_order', 'payment_order', 'closed_order') default 'selecting_order',
    created_at datetime default current_timestamp,
    foreign key (user_id) references users(id)
);

create table room_members (
	id INT auto_increment primary key,
    user_id Int not null,
    room_id int not null,
    foreign key (user_id) references users(id),
    foreign key (room_id) references rooms(id),
    unique (user_id, room_id)
)