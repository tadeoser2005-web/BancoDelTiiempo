export default function mostrarFavoritos(id_usuario) {
    const db = connectDB();
    return db.allAsync(`
        SELECT s.*
        FROM servicios s
        JOIN usuario-servicios-favoritos usf ON s.id_servicio = usf.id_servicio
        WHERE usf.id_usuario = ?
    `, [id_usuario]);
}