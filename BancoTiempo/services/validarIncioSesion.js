export default async function validarInicioSesion(correo, contrasena) {
    const db = connectDB();

    const usuario = await db.getAsync(`
        SELECT *
        FROM usuario
        WHERE correo = ? AND contrasena = ?
    `, [correo, contrasena]);

    if (!usuario) {
        throw new Error('Correo o contraseña incorrectos');
    }

    return true;
}