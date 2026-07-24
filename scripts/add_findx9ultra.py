import pymysql
import json

# 数据库连接
conn = pymysql.connect(
    host='127.0.0.1',
    port=3306,
    user='root',
    password='root',
    database='people_techno',
    charset='utf8mb4'
)
cursor = conn.cursor()

try:
    # 检查是否已存在
    cursor.execute("SELECT id FROM phone WHERE name LIKE '%Find X9 Ultra%'")
    existing = cursor.fetchone()
    if existing:
        print(f"OPPO Find X9 Ultra 已存在，ID: {existing[0]}")
        # 删除旧数据重新录入
        phone_id = existing[0]
        cursor.execute("DELETE FROM phone_battery WHERE phone_id=%s", (phone_id,))
        cursor.execute("DELETE FROM phone_benchmark WHERE phone_id=%s", (phone_id,))
        cursor.execute("DELETE FROM phone_game_test WHERE phone_id=%s", (phone_id,))
        cursor.execute("DELETE FROM phone_basic WHERE phone_id=%s", (phone_id,))
        cursor.execute("DELETE FROM phone WHERE id=%s", (phone_id,))
        conn.commit()
        print("已删除旧数据，重新录入...")

    # 获取当前最大ID
    cursor.execute("SELECT MAX(id) FROM phone")
    max_id = cursor.fetchone()[0] or 293
    phone_id = max_id + 1

    # 1. 插入主表 phone
    phone_sql = """
    INSERT INTO phone (id, brand, name, category, price, cover_image,
                       bg_color, image_color, bg_gradient, score, score_label, enabled,
                       create_time, update_time)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
    """
    cursor.execute(phone_sql, (
        phone_id, 'OPPO', 'Find X9 Ultra', '旗舰', 6999, None,
        '#1a1a1a', '#2a2a2a', 'linear-gradient(135deg, #1a1a1a 0%, #0a3d2e 100%)',
        '98.5', '影像旗舰,骁龙8至尊版,2亿像素', 1
    ))
    print(f"插入 phone 表，ID: {phone_id}")

    # 2. 插入基础数据 phone_basic
    basic_sql = """
    INSERT INTO phone_basic (phone_id, test_model, launch_date, processor, memory_config,
                             test_version, battery_capacity, screen_size)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """
    cursor.execute(basic_sql, (
        phone_id, 'OPPO Find X9 Ultra', '2026-04', '骁龙8 Elite Gen5', '16GB+512GB/1TB',
        'ColorOS 16', 7050, '6.82英寸'
    ))
    print("插入 phone_basic 表")

    # 3. 插入游戏测试数据 phone_game_test
    game_tests = [
        ('王者荣耀', 120.0, '极高帧率+极致画质', 3.8, '流畅运行'),
        ('和平精英', 89.8, 'HDR高清+90帧', 4.5, '流畅运行'),
        ('原神', 59.5, '最高画质+60帧', 5.8, '流畅运行'),
        ('崩坏：星穹铁道', 58.9, '最高画质+60帧', 6.2, '流畅运行'),
        ('绝区零', 59.2, '最高画质+60帧', 5.5, '流畅运行'),
    ]
    game_sql = """
    INSERT INTO phone_game_test (phone_id, game_name, avg_fps, settings, power, remark)
    VALUES (%s, %s, %s, %s, %s, %s)
    """
    for game in game_tests:
        cursor.execute(game_sql, (phone_id,) + game)
    print(f"插入 {len(game_tests)} 条游戏测试数据")

    # 4. 插入跑分数据 phone_benchmark
    benchmarks = [
        ('安兔兔', 'V10', 2850000, 99),
        ('Geekbench 6 单核', 'V6', 3200, 98),
        ('Geekbench 6 多核', 'V6', 10500, 99),
        ('GFXBench', 'V5', 185, 97),
    ]
    bench_sql = """
    INSERT INTO phone_benchmark (phone_id, name, version, score, percentile)
    VALUES (%s, %s, %s, %s, %s)
    """
    for bench in benchmarks:
        cursor.execute(bench_sql, (phone_id,) + bench)
    print(f"插入 {len(benchmarks)} 条跑分数据")

    # 5. 插入电池续航数据 phone_battery
    battery_tests = [
        ('视频播放', '18小时', 5.5),
        ('游戏续航', '8小时', 12.5),
        ('日常综合', '1.8天', 2.3),
        ('100W快充', '35分钟充满', None),
    ]
    battery_sql = """
    INSERT INTO phone_battery (phone_id, scene, duration, discharge_rate)
    VALUES (%s, %s, %s, %s)
    """
    for bat in battery_tests:
        cursor.execute(battery_sql, (phone_id,) + bat)
    print(f"插入 {len(battery_tests)} 条续航数据")

    conn.commit()
    print(f"\n✅ OPPO Find X9 Ultra 录入成功！ID: {phone_id}")

    # 验证数据
    cursor.execute("SELECT id, brand, name, score, score_label FROM phone WHERE id=%s", (phone_id,))
    row = cursor.fetchone()
    print(f"\n验证: ID={row[0]}, 品牌={row[1]}, 型号={row[2]}, 评分={row[3]}, 标签={row[4]}")

except Exception as e:
    conn.rollback()
    print(f"❌ 错误: {e}")
    raise
finally:
    cursor.close()
    conn.close()
