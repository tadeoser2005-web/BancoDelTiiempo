export default function añadirFavorito(id_usuario, id_servicio) {
    const db = connectDB();
    return db.runAsync(`
        INSERT INTO usuario-servicios-favoritos (id_usuario, id_servicio)
        VALUES (?, ?)
    `, [id_usuario, id_servicio]);
}