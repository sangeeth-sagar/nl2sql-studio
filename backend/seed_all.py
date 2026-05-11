import asyncio
import sqlite3
from app.core.security import get_password_hash

def seed_database():
    # Connect to your SQLite file
    conn = sqlite3.connect('sql_app.db')
    cursor = conn.cursor()

    try:
        # 1. Departments
        departments = [
            (1, 'Engineering', 500000.0, 'Floor 3', 1),
            (2, 'Sales', 300000.0, 'Floor 1', 5),
            (3, 'Marketing', 200000.0, 'Floor 2', 8)
        ]
        cursor.executemany("INSERT OR REPLACE INTO departments VALUES (?, ?, ?, ?, ?)", departments)

        # 2. Employees (Note: password hash is needed for your auth logic)
        hashed_pwd = get_password_hash("password123")
        employees = [
            (1, 'Alice Johnson', 'alice@company.com', hashed_pwd, 1, 95000.0, '2020-03-15', 'Senior Engineer', 1),
            (2, 'Bob Smith', 'bob@company.com', hashed_pwd, 1, 85000.0, '2021-06-01', 'Engineer', 1),
            (3, 'Carol White', 'carol@company.com', hashed_pwd, 1, 90000.0, '2019-11-20', 'Lead Engineer', 1)
        ]
        # Adjust column count based on your specific 'users' or 'employees' table schema
        cursor.executemany("INSERT OR REPLACE INTO employees (id, name, email, hashed_password, department_id, salary, hire_date, role, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", employees)

        # 3. Products
        products = [
            (1, 'Laptop Pro 15', 'Electronics', 1299.99, 45, 'TechCorp'),
            (2, 'Wireless Mouse', 'Electronics', 29.99, 200, 'PeripheralCo'),
            (3, 'Standing Desk', 'Furniture', 599.99, 20, 'OfficePro')
        ]
        cursor.executemany("INSERT OR REPLACE INTO products VALUES (?, ?, ?, ?, ?, ?)", products)

        # 4. Orders
        orders = [
            (1, 'Acme Corp', 'acme@corp.com', '2024-01-15', 1899.97, 'completed', 6),
            (2, 'TechStart Inc', 'info@techstart.com', '2024-01-22', 2599.98, 'completed', 7)
        ]
        cursor.executemany("INSERT OR REPLACE INTO orders VALUES (?, ?, ?, ?, ?, ?, ?)", orders)

        # 5. Order Items
        order_items = [
            (1, 1, 1, 1, 1299.99),
            (2, 1, 2, 2, 29.99),
            (3, 2, 1, 2, 1299.99)
        ]
        cursor.executemany("INSERT OR REPLACE INTO order_items VALUES (?, ?, ?, ?, ?)", order_items)

        # 6. Sales Targets
        targets = [
            (1, 2, 2024, 1, 80000, 72000),
            (2, 2, 2024, 2, 85000, 91000)
        ]
        cursor.executemany("INSERT OR REPLACE INTO sales_targets VALUES (?, ?, ?, ?, ?, ?)", targets)

        conn.commit()
        print("✅ All tables seeded successfully!")

    except Exception as e:
        print(f"❌ Error seeding data: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    seed_database()