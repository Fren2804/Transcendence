# 📚 Documentación Prisma (Guía práctica)
## 🧩 Comandos básicos

Estos son los comandos más comunes que usarás en desarrollo:

```bash
npx prisma generate     # Genera el cliente de Prisma
npx prisma studio       # Abre interfaz visual de la base de datos
```

## 📂 Ver configuración actual

Para comprobar cómo está conectada tu base de datos y el esquema:

```bash
cd ~/transcendence/src/backend

cat .env | grep DATABASE_URL   # Ver URL de la base de datos
cat prisma/schema.prisma       # Ver el esquema Prisma

npx prisma db pull             # Sincroniza esquema desde la BD
```

## 🔄 Migraciones
### ➤ Crear una migración (desarrollo)

```bash
npx prisma migrate dev --name nombre_de_la_migracion
```

Ejemplo:

```bash
npx prisma migrate dev --name init_new_schema
```

👉 Esto:

- Aplica cambios al esquema
- Crea archivos de migración
- Actualiza la base de datos

## 💣 Resetear / forzar cambios
### ➤ Aplicar cambios sin migraciones (rápido pero peligroso)

```bash
npx prisma db push
```

👉 Útil para:

- Prototipos
- Cambios rápidos

## ❗ No recomendado en producción
### ➤ Resetear completamente la base de datos

```bash
npx prisma migrate reset
```

👉 Esto:

- Borra toda la BD
- Reaplica migraciones
- Ejecuta seed si existe

## 🐳 Flujo recomendado con Docker (limpio)

1. Levantar la base de datos
```bash
docker compose up -d database
```
2. Crear migración
```bash
npx prisma migrate dev --name nombre_que_quieras
```
3. Entrar al contenedor (opcional)
```bash
docker exec -it trans_db sh
```
4. Generar cliente Prisma
```bash
npx prisma generate
```


## 🚀 Producción (IMPORTANTE)
### ➤ Aplicar migraciones en producción
```bash
npx prisma migrate deploy
```

 👉 Este es EL comando clave en producción
- No crea nuevas migraciones
- Solo aplica las existentes

## 🌱 Seed de la base de datos
```bash
npx prisma db seed
```

👉 Sirve para:

- Insertar datos iniciales
- Crear usuarios de prueba, etc.

## 🛠️ Interfaz visual
```bash
npx prisma studio
```

👉 Permite:

- Ver tablas
- Editar datos fácilmente

## 🧠 Resumen rápido
- generate → crea cliente
- migrate dev → crea + aplica migraciones (dev)
- migrate deploy → aplica migraciones (prod)
- db push → fuerza esquema sin migraciones
- migrate reset → borra todo y empieza de cero
- db seed → datos iniciales
- studio → UI para la BD