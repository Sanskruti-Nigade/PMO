// Prints the generated DDL: node db/schema.sql.js > db/schema.sql
console.log(require("./schema").ddl());
