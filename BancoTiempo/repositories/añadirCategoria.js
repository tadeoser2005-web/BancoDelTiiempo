export default function añadirCategoria(nombre, descripcion) {
    const db = connectDB();
    return db.runAsync(`
        INSERT INTO categorias (nombre, descripcion)
        VALUES (?, ?)
    `, [nombre, descripcion]);
}