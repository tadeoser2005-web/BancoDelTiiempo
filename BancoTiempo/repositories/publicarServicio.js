export default function añadirServicio(id_usuario, nombre, descripcion, valor_en_horas, categoria_id) {
    const db = connectDB();
    return db.runAsync(`
        INSERT INTO servicios (id_usuario, nombre, descripcion, valor_en_horas, categoria_id)
        VALUES (?, ?, ?, ?, ?)
    `, [id_usuario, nombre, descripcion, valor_en_horas, categoria_id]);
}