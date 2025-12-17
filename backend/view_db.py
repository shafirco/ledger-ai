import sqlite3
from datetime import datetime

conn = sqlite3.connect('ledger.db')
cursor = conn.cursor()

# Get all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("=" * 50)
print("TABLES IN DATABASE:")
print("=" * 50)
for table in tables:
    print(f"  - {table[0]}")

# View Users table
print("\n" + "=" * 50)
print("USERS TABLE:")
print("=" * 50)
cursor.execute("SELECT * FROM users")
users = cursor.fetchall()
if users:
    # Get column names
    cursor.execute("PRAGMA table_info(users)")
    columns = [col[1] for col in cursor.fetchall()]
    print(f"Columns: {', '.join(columns)}")
    print("-" * 50)
    for user in users:
        print(f"ID: {user[0]}")
        print(f"Email: {user[1]}")
        print(f"Password Hash: {user[2][:20]}...")
        print(f"Created At: {user[3]}")
        print("-" * 50)
else:
    print("No users found")

# View Accounts table
print("\n" + "=" * 50)
print("ACCOUNTS TABLE:")
print("=" * 50)
cursor.execute("SELECT * FROM accounts")
accounts = cursor.fetchall()
if accounts:
    # Get column names
    cursor.execute("PRAGMA table_info(accounts)")
    columns = [col[1] for col in cursor.fetchall()]
    print(f"Columns: {', '.join(columns)}")
    print("-" * 50)
    for account in accounts:
        print(f"ID: {account[0]}")
        print(f"User ID: {account[1]}")
        print(f"Name: {account[2]}")
        print(f"Created At: {account[3]}")
        print("-" * 50)
else:
    print("No accounts found")

conn.close()

