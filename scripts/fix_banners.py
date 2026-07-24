import pymysql

conn = pymysql.connect(
    host='127.0.0.1',
    port=3306,
    user='root',
    password='root',
    database='people_techno',
    charset='utf8mb4'
)
cursor = conn.cursor()

# Banner 1: OPPO Find X7 Ultra (id=204)
cursor.execute("UPDATE banner SET phone_id=204, link_type='phone' WHERE id=1")
# Banner 2: HUAWEI Mate 70 Pro+ (id=151)
cursor.execute("UPDATE banner SET phone_id=151, link_type='phone' WHERE id=2")
# Banner 3: Samsung Galaxy S24 Ultra (id=127)
cursor.execute("UPDATE banner SET phone_id=127, link_type='phone' WHERE id=3")

conn.commit()

cursor.execute("SELECT id, brand, model, phone_id, link_type FROM banner")
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()
