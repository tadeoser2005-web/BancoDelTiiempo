export default async function listarUsuarios() {
    const db = await connectDB();
    const usuarios = await db.allAsync(`
        SELECT u.id_usuario, u.nombre, u.correo, u.rol, u.nivel_educativo,
               ur.creditos, ua.puesto
        FROM usuario u
        LEFT JOIN usuario_regular ur ON u.id_usuario = ur.id_usuario
        LEFT JOIN usuario_administrador ua ON u.id_usuario = ua.id_usuario
    `);
    return usuarios;
}