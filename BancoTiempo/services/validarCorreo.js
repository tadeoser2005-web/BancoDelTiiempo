export default function validarCorreo(correo) {
    const db = connectDB();
    return db.getAsync(`
        SELECT *
        FROM usuario
        WHERE correo = ?
    `, [correo]);
}