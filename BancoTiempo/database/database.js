//importamos sqlite
import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'BaseDatos.db';

let dbPromise = null;

export async function connectDB() {
    if (!dbPromise) {
        dbPromise = SQLite.openDatabaseAsync(DATABASE_NAME);
    }
    return await dbPromise;
}

export async function inicializarDB() {

    const db = await connectDB();

    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS usuario (
    id_usuario      INT          NOT NULL AUTO_INCREMENT,
    nombre          VARCHAR(50)  NOT NULL,
    correo          VARCHAR(50)  NOT NULL,
    rol             VARCHAR(30)  NULL,
    nivel_educativo VARCHAR(30)  NOT NULL,
    contrasena      VARCHAR(30)  NOT NULL,
    CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuario_correo UNIQUE (correo),
    CONSTRAINT chk_usuario_correo CHECK (correo LIKE '%_@_%.__%')
);

CREATE TABLE IF NOT EXISTS usuario_regular (
    id_usuario INT NOT NULL,
    creditos   INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_usuario_regular PRIMARY KEY (id_usuario),
    CONSTRAINT fk_regular_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE CASCADE,
    CONSTRAINT chk_creditos CHECK (creditos >= 0)
);

CREATE TABLE IF NOT EXISTS usuario_administrador (
    id_usuario INT         NOT NULL,
    puesto     VARCHAR(20) NOT NULL,
    CONSTRAINT pk_usuario_admin PRIMARY KEY (id_usuario),
    CONSTRAINT fk_admin_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usuario-servicios-favoritos (
    id_usuario  INT NOT NULL,
    id_servicio INT NOT NULL,
    CONSTRAINT pk_usuario_servicios_favoritos PRIMARY KEY (id_usuario, id_servicio),
    CONSTRAINT fk_usf_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_usf_servicio FOREIGN KEY (id_servicio)
        REFERENCES servicios (id_servicio) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS habilidades (
    id_habilidad INT         NOT NULL AUTO_INCREMENT,
    nombre       VARCHAR(30) NOT NULL,
    CONSTRAINT pk_habilidades PRIMARY KEY (id_habilidad),
    CONSTRAINT uq_habilidad_nombre UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS categorias (
    id_categoria INT         NOT NULL AUTO_INCREMENT,
    nombre       VARCHAR(30) NOT NULL,
    CONSTRAINT pk_categorias PRIMARY KEY (id_categoria),
    CONSTRAINT uq_categoria_nombre UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS usuarios_habilidades (
    id_habilidad INT NOT NULL,
    id_usuario   INT NOT NULL,
    CONSTRAINT pk_usuarios_habilidades PRIMARY KEY (id_habilidad, id_usuario),
    CONSTRAINT fk_uh_habilidad FOREIGN KEY (id_habilidad)
        REFERENCES habilidades (id_habilidad),
    CONSTRAINT fk_uh_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS servicios (
    id_servicio    INT           NOT NULL AUTO_INCREMENT,
    valor_en_horas INT           NOT NULL,
    estatus        BOOLEAN       NOT NULL DEFAULT TRUE,
    descripcion    VARCHAR(1000) NOT NULL,
    disponibilidad  VARCHAR(100)  NOT NULL,
    categoria_id    INT           NOT NULL,
    id_usuario     INT           NOT NULL,
    CONSTRAINT pk_servicios PRIMARY KEY (id_servicio),
    CONSTRAINT fk_servicio_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario),
    CONSTRAINT fk_servicio_categoria FOREIGN KEY (categoria_id)
        REFERENCES categorias (id_categoria),
    CONSTRAINT chk_valor_horas CHECK (valor_en_horas > 0)
);

CREATE TABLE IF NOT EXISTS solicitud (
    id_solicitud    INT         NOT NULL AUTO_INCREMENT,
    fecha_solicitud DATE        NOT NULL,
    fecha_tentativa DATE        NOT NULL,
    estado          VARCHAR(15) NOT NULL DEFAULT 'Pendiente',
    id_servicio     INT         NOT NULL,
    id_usuario      INT         NOT NULL,
    CONSTRAINT pk_solicitud PRIMARY KEY (id_solicitud),
    CONSTRAINT fk_solicitud_servicio FOREIGN KEY (id_servicio)
        REFERENCES servicios (id_servicio),
    CONSTRAINT fk_solicitud_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario),
    CONSTRAINT chk_solicitud_estado CHECK
        (estado IN ('Pendiente','Aceptada','Rechazada','Cancelada','Completada')),
    CONSTRAINT chk_solicitud_fechas CHECK (fecha_tentativa >= fecha_solicitud)
);  
    `);
    //devolvemos la conexion para poder usarla en otras funciones
    return db;
}