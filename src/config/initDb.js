import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const {
	DB_HOST = 'localhost',
	DB_PORT = '3306',
	DB_USER = 'root',
	DB_PASSWORD = '',
	DB_NAME = 'smart_business',
} = process.env;

export async function initializeDatabase() {
	const connection = await mysql.createConnection({
		host: DB_HOST,
		port: Number(DB_PORT),
		user: DB_USER,
		password: DB_PASSWORD,
		multipleStatements: true,
	});
	try {
		await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
		await connection.query(`USE \`${DB_NAME}\``);
		await connection.query(`
			CREATE TABLE IF NOT EXISTS users (
				id INT AUTO_INCREMENT PRIMARY KEY,
				email VARCHAR(255) NOT NULL UNIQUE,
				password VARCHAR(255) NOT NULL,
				role ENUM('user','admin') NOT NULL DEFAULT 'user',
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
			) ENGINE=InnoDB;
		`);
		await connection.query(`
			CREATE TABLE IF NOT EXISTS products (
				id INT AUTO_INCREMENT PRIMARY KEY,
				name VARCHAR(255) NOT NULL,
				description TEXT,
				price DECIMAL(10,2) NOT NULL DEFAULT 0,
				category VARCHAR(100) NOT NULL,
				stock INT NOT NULL DEFAULT 0,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
			) ENGINE=InnoDB;
		`);
		await connection.query(`
			CREATE TABLE IF NOT EXISTS orders (
				id INT AUTO_INCREMENT PRIMARY KEY,
				user_id INT NOT NULL,
				total DECIMAL(10,2) NOT NULL DEFAULT 0,
				status ENUM('pending','paid','shipped','cancelled') NOT NULL DEFAULT 'pending',
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
			) ENGINE=InnoDB;
		`);
		await connection.query(`
			CREATE TABLE IF NOT EXISTS order_items (
				order_id INT NOT NULL,
				product_id INT NOT NULL,
				quantity INT NOT NULL,
				price DECIMAL(10,2) NOT NULL,
				PRIMARY KEY (order_id, product_id),
				CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
				CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
			) ENGINE=InnoDB;
		`);
	} finally {
		await connection.end();
	}
}
