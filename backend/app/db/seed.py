import sqlite3
import os

DEMO_DB_PATH = "./demo_data.db"


def seed_demo_database():
    """Create and seed a rich demo SQLite database for NL2SQL queries."""
    if os.path.exists(DEMO_DB_PATH):
        return

    conn = sqlite3.connect(DEMO_DB_PATH)
    cur = conn.cursor()

    # --- Schema ---
    cur.executescript("""
    CREATE TABLE IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        budget REAL,
        location TEXT,
        manager_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        department_id INTEGER REFERENCES departments(id),
        salary REAL,
        hire_date TEXT,
        role TEXT,
        is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT,
        price REAL,
        stock_quantity INTEGER,
        supplier TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY,
        customer_name TEXT,
        customer_email TEXT,
        order_date TEXT,
        total_amount REAL,
        status TEXT,
        employee_id INTEGER REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id),
        product_id INTEGER REFERENCES products(id),
        quantity INTEGER,
        unit_price REAL
    );

    CREATE TABLE IF NOT EXISTS sales_targets (
        id INTEGER PRIMARY KEY,
        department_id INTEGER REFERENCES departments(id),
        year INTEGER,
        quarter INTEGER,
        target_amount REAL,
        achieved_amount REAL
    );
    """)

    # Departments
    departments = [
        (1, "Engineering", 500000, "Floor 3", 1),
        (2, "Sales", 300000, "Floor 1", 5),
        (3, "Marketing", 200000, "Floor 2", 8),
        (4, "HR", 150000, "Floor 1", 10),
        (5, "Finance", 250000, "Floor 4", 12),
    ]
    cur.executemany("INSERT INTO departments VALUES (?,?,?,?,?)", departments)

    # Employees
    employees = [
        (1, "Alice Johnson", "alice@company.com", 1, 95000, "2020-03-15", "Senior Engineer", 1),
        (2, "Bob Smith", "bob@company.com", 1, 85000, "2021-06-01", "Engineer", 1),
        (3, "Carol White", "carol@company.com", 1, 90000, "2019-11-20", "Lead Engineer", 1),
        (4, "David Brown", "david@company.com", 1, 78000, "2022-01-10", "Junior Engineer", 1),
        (5, "Emma Davis", "emma@company.com", 2, 72000, "2020-08-05", "Sales Manager", 1),
        (6, "Frank Miller", "frank@company.com", 2, 65000, "2021-03-22", "Sales Rep", 1),
        (7, "Grace Wilson", "grace@company.com", 2, 68000, "2022-05-15", "Sales Rep", 1),
        (8, "Henry Moore", "henry@company.com", 3, 70000, "2020-12-01", "Marketing Lead", 1),
        (9, "Iris Taylor", "iris@company.com", 3, 60000, "2023-02-14", "Marketing Analyst", 1),
        (10, "Jack Anderson", "jack@company.com", 4, 65000, "2019-07-30", "HR Manager", 1),
        (11, "Karen Thomas", "karen@company.com", 4, 55000, "2021-09-12", "HR Specialist", 1),
        (12, "Leo Jackson", "leo@company.com", 5, 88000, "2018-04-20", "Finance Director", 1),
        (13, "Mia Harris", "mia@company.com", 5, 72000, "2020-10-05", "Financial Analyst", 1),
        (14, "Noah Martin", "noah@company.com", 1, 82000, "2021-12-08", "Engineer", 0),
        (15, "Olivia Garcia", "olivia@company.com", 2, 63000, "2022-08-17", "Sales Rep", 1),
    ]
    cur.executemany("INSERT INTO employees VALUES (?,?,?,?,?,?,?,?)", employees)

    # Products
    products = [
        (1, "Laptop Pro 15", "Electronics", 1299.99, 45, "TechCorp"),
        (2, "Wireless Mouse", "Electronics", 29.99, 200, "PeripheralCo"),
        (3, "Standing Desk", "Furniture", 599.99, 20, "OfficePro"),
        (4, "Ergonomic Chair", "Furniture", 449.99, 35, "ComfortSeats"),
        (5, "4K Monitor", "Electronics", 699.99, 60, "DisplayTech"),
        (6, "Mechanical Keyboard", "Electronics", 149.99, 90, "TypeMaster"),
        (7, "Webcam HD", "Electronics", 89.99, 120, "VisionCo"),
        (8, "USB-C Hub", "Electronics", 49.99, 180, "ConnectPro"),
        (9, "Notebook Set", "Stationery", 12.99, 500, "PaperCo"),
        (10, "Coffee Machine", "Appliances", 199.99, 15, "BrewMaster"),
    ]
    cur.executemany("INSERT INTO products VALUES (?,?,?,?,?,?)", products)

    # Orders
    orders = [
        (1, "Acme Corp", "acme@corp.com", "2024-01-15", 1899.97, "completed", 6),
        (2, "TechStart Inc", "info@techstart.com", "2024-01-22", 2599.98, "completed", 7),
        (3, "Sunrise LLC", "hello@sunrise.com", "2024-02-03", 649.99, "completed", 5),
        (4, "Global Trading", "orders@global.com", "2024-02-14", 1149.97, "completed", 6),
        (5, "NextGen Co", "buy@nextgen.com", "2024-03-01", 3249.96, "completed", 15),
        (6, "Alpha Solutions", "alpha@sol.com", "2024-03-15", 799.98, "completed", 7),
        (7, "Beta Systems", "beta@sys.com", "2024-04-02", 449.99, "completed", 6),
        (8, "Gamma Corp", "gamma@corp.com", "2024-04-18", 1999.97, "completed", 5),
        (9, "Delta Industries", "delta@ind.com", "2024-05-05", 1299.99, "completed", 15),
        (10, "Epsilon Ltd", "eps@ltd.com", "2024-05-20", 889.97, "shipped", 7),
        (11, "Zeta Group", "zeta@grp.com", "2024-06-01", 2149.96, "processing", 6),
        (12, "Eta Ventures", "eta@ven.com", "2024-06-10", 599.99, "pending", 15),
    ]
    cur.executemany("INSERT INTO orders VALUES (?,?,?,?,?,?,?)", orders)

    # Order Items
    order_items = [
        (1, 1, 1, 1, 1299.99), (2, 1, 2, 2, 29.99), (3, 1, 6, 1, 149.99), (4, 1, 9, 3, 12.99),
        (5, 2, 1, 2, 1299.99),
        (6, 3, 4, 1, 449.99), (7, 3, 2, 1, 29.99), (8, 3, 9, 1, 12.99),
        (9, 4, 5, 1, 699.99), (10, 4, 7, 1, 89.99), (11, 4, 8, 2, 49.99), (12, 4, 9, 2, 12.99),
        (13, 5, 1, 2, 1299.99), (14, 5, 5, 1, 699.99),
        (15, 6, 3, 1, 599.99), (16, 6, 2, 1, 29.99), (17, 6, 9, 2, 12.99),
        (18, 7, 4, 1, 449.99),
        (19, 8, 1, 1, 1299.99), (20, 8, 6, 1, 149.99), (21, 8, 7, 1, 89.99), (22, 8, 8, 1, 49.99),
        (23, 9, 1, 1, 1299.99),
        (24, 10, 5, 1, 699.99), (25, 10, 6, 1, 149.99), (26, 10, 8, 1, 49.99),
    ]
    cur.executemany("INSERT INTO order_items VALUES (?,?,?,?,?)", order_items)

    # Sales Targets
    targets = [
        (1, 2, 2024, 1, 80000, 72000), (2, 2, 2024, 2, 85000, 91000),
        (3, 2, 2024, 3, 90000, 88000), (4, 2, 2024, 4, 95000, 0),
        (5, 3, 2024, 1, 50000, 48000), (6, 3, 2024, 2, 55000, 58000),
        (7, 3, 2024, 3, 60000, 55000), (8, 3, 2024, 4, 65000, 0),
    ]
    cur.executemany("INSERT INTO sales_targets VALUES (?,?,?,?,?,?)", targets)

    conn.commit()
    conn.close()
    print(f"✅ Demo database seeded at {DEMO_DB_PATH}")
