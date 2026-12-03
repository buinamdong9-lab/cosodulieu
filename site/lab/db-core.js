// Fichier classique partagé par le worker et les tests Node.
(function (scope) {
  function sqliteDDL(dataset, table) {
    if (table.ddl) {
      let ddl = table.ddl.replace('DEFAULT (GETDATE())', 'DEFAULT CURRENT_DATE');
      for (const key of table.pk) {
        ddl = ddl.replace(new RegExp('(' + key + ' CHAR\\(10\\))'), '$1 NOT NULL');
      }
      return ddl;
    }
    const fields = table.cols.map(col => col + (col === 'Luong' ? ' INTEGER' : ' TEXT') + (table.pk.includes(col) ? ' NOT NULL' : ''));
    fields.push('PRIMARY KEY (' + table.pk.join(', ') + ')');
    dataset.links.filter(link => link.from === table.name).forEach(link => {
      fields.push('FOREIGN KEY (' + link.col + ') REFERENCES ' + link.to + '(' + link.target + ') DEFERRABLE INITIALLY DEFERRED');
    });
    return 'CREATE TABLE ' + table.name + ' (\n  ' + fields.join(',\n  ') + '\n)';
  }

  function openDB(SQL, dataset, bytes) {
    const db = new SQL.Database(bytes || undefined);
    db.run('PRAGMA foreign_keys=ON');
    if (bytes) return db;
    db.run('BEGIN');
    try {
      for (const table of dataset.tables) db.run(sqliteDDL(dataset, table));
      for (const table of dataset.tables) {
        const slots = table.cols.map(() => '?').join(',');
        for (const row of table.rows) db.run('INSERT INTO ' + table.name + ' VALUES (' + slots + ')', row);
      }
      db.run('COMMIT');
      return db;
    } catch (err) {
      db.close();
      throw err;
    }
  }

  // Chỉ cho chạy một câu lệnh. Bỏ chú thích khi phân loại, giữ nguyên chuỗi và định danh.
  function inspect(sql) {
    if (typeof sql !== 'string' || !sql.trim() || sql.length > 32000) throw Error('Nhập một câu SQL dài tối đa 32.000 ký tự.');
    const masked = sql.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|\[(?:\]\]|[^\]])*\]|`[^`]*`|--[^\n]*|\/\*[\s\S]*?\*\//g, token => token.startsWith('--') || token.startsWith('/*') ? ' ' : 'v');
    const body = masked.trim().replace(/;\s*$/, '');
    if (body.includes(';')) throw Error('Mỗi lượt chỉ chạy một câu lệnh.');
    if (!/^(SELECT|WITH|INSERT|DELETE|UPDATE)\b/i.test(body) || /\b(?:EXEC|PROCEDURE|CURSOR|TRIGGER|FUNCTION|TOP|PERCENT|APPLY|ROLLUP|CUBE|OUTPUT|MERGE|INTO\s+#|GO)\b/i.test(body)) {
      throw Error('Cú pháp này cần SQL Server/SSMS. Playground nhận SELECT, WITH, INSERT, UPDATE hoặc DELETE tương thích SQLite.');
    }
    const mutates = /\b(?:INSERT|UPDATE|DELETE)\b/i.test(body);
    return {mutates};
  }

  function query(db, sql, limit = 1000) {
    const stmt = db.prepare(sql);
    try {
      const columns = stmt.getColumnNames();
      const values = [];
      while (stmt.step()) {
        if (values.length >= limit) throw Error('Kết quả vượt ' + limit + ' dòng. Hãy thu hẹp điều kiện.');
        values.push(stmt.get());
      }
      return {columns, values};
    } finally {
      stmt.free();
    }
  }

  function equalResult(a, b, ordered) {
    if (a.columns.length !== b.columns.length || a.values.length !== b.values.length) return false;
    const rows = result => result.values.map(x => JSON.stringify(x));
    const left = rows(a), right = rows(b);
    if (!ordered) { left.sort(); right.sort(); }
    return left.every((value, i) => value === right[i]);
  }

  function grade(SQL, dataset, exercise, sql) {
    if (inspect(sql).mutates) throw Error('Bài truy vấn chỉ chấm câu lệnh đọc dữ liệu.');
    for (let variant = 0; variant < 3; variant++) {
      const db = openDB(SQL, dataset);
      try {
        // Chỉ bản sao kiểm thử thay đổi. Biến thể 1 tạo nhóm rỗng, biến thể 2 tạo đồng hạng.
        if (variant === 1) {
          db.run("DELETE FROM NhanVien WHERE MaNV IN ('NV05','NV06','NV10')");
          db.run("UPDATE NhanVien SET MaPB='PB01' WHERE MaPB='PB03'");
        }
        if (variant === 2) db.run("UPDATE NhanVien SET Luong=15000000 WHERE MaNV='NV05'");
        db.run('PRAGMA query_only=ON');
        const expected = query(db, exercise.sql);
        const actual = query(db, sql);
        if (!equalResult(actual, expected, exercise.ordered)) return {pass:false,variant,actual,expected};
      } finally { db.close(); }
    }
    return {pass:true};
  }
  scope.LabDB = {sqliteDDL,openDB,inspect,query,equalResult,grade};
})(globalThis);
