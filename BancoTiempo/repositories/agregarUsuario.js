export default async function agregarUsuario(nombre, correo, rol, nivel_educativo, contrasena) {
    const db = connectDB();
    return await db.runAsync(`
        INSERT INTO usuario (nombre, correo, rol, nivel_educativo, contrasena)
        VALUES (?, ?, ?, ?, ?)
    `, [nombre, correo, rol, nivel_educativo, contrasena]);
}