importScripts('../vendor/lab/sql-wasm.js','db-core.js');
const engine = initSqlJs({locateFile: file => new URL('../vendor/lab/' + file, location.href).href});
self.onmessage = async ({data}) => {
  let db;
  try {
    const SQL = await engine;
    const {action,dataset,exercise,sql,bytes} = data;
    if (action === 'grade') {
      self.postMessage({value:LabDB.grade(SQL,dataset,exercise,sql)});
      return;
    }
    db = LabDB.openDB(SQL,dataset,action === 'expected' ? null : bytes);
    const {mutates} = LabDB.inspect(sql);
    if (!mutates) db.run('PRAGMA query_only=ON');
    const result = LabDB.query(db,sql);
    self.postMessage({value:{...result, affected:mutates ? db.getRowsModified() : null, bytes:mutates ? db.export() : null}});
  } catch (error) {
    self.postMessage({error:String(error.message || error)});
  } finally { if (db) db.close(); }
};
