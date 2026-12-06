export default function AgregarUsuarioRegular(id_usuario) {
    const db = connectDB();
    return db.runAsync(`
        INSERT INTO usuario_regular (id_usuario, creditos)
        VALUES (?, 0)
    `, [id_usuario]);
}