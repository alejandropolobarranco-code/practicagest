PROYECTO DE GESTIÓN DE BECARIOS
GUÍA TÉCNICA, INSTALACIÓN Y MANTENIMIENTO
============================================================

Documento de continuidad para desarrolladores y personal técnico.
Última revisión documental: diciembre de 2026.
Versión de referencia del proyecto: v2.4.0
Rama principal de trabajo conocida: feature/integrar-symfony
Repositorio: https://github.com/alejandropolobarranco-code/practicagest

IMPORTANTE
----------
Este documento describe el estado conocido del proyecto en la versión
v2.4.0. Antes de realizar cambios, comprobar la rama, el commit y el
contenido real del repositorio. La documentación debe actualizarse cuando
cambien archivos, dependencias, rutas, estructura o comportamiento.

No se deben copiar credenciales, contraseñas, tokens ni valores privados
de los archivos .env o .env.local a este documento ni al repositorio.


1. OBJETIVO Y ALCANCE
--------------------
Aplicación web interna para la gestión de becarios, tareas y asignaciones
de prácticas. Está dividida en dos zonas:

A) Administración:
   - Gestión de becarios y sus datos de prácticas.
   - Creación y mantenimiento de tareas.
   - Asignación de tareas a becarios y gestión de fechas/estados.
   - Calendario de asignaciones.
   - Informes y estadísticas.
   - Gestión de cuentas de usuario, activación y restablecimiento de
     contraseñas.

B) Panel del becario:
   - Consulta de sus propias asignaciones y tareas.
   - Consulta de calendario.
   - Actualización permitida del estado de sus tareas.
   - Consulta de su perfil personal (solo lectura).

La aplicación utiliza una API en Symfony como backend y una interfaz
React como frontend. Los datos se almacenan en MariaDB/MySQL.

No es una aplicación de demostración: los cambios deben respetar las
reglas de negocio, la separación de permisos y la integridad de los datos.


2. TECNOLOGÍAS Y HERRAMIENTAS
-----------------------------
BACKEND
- PHP: requisito declarado >= 8.2.
- Versión utilizada en el entorno de desarrollo: PHP 8.3.36, compilación
  de 32 bits.
- Symfony: rama 7.4 LTS (en el entorno revisado, 7.4.22).
- Doctrine ORM: dependencia ^3.7.
- DoctrineBundle: ^2.19.
- DoctrineMigrationsBundle: ^3.7.
- Composer: gestión de dependencias PHP.

FRONTEND
- React y React DOM: ^19.0.0.
- React Router DOM: ^7.18.6.
- Vite: dependencia declarada ^6.3.1; versión instalada y utilizada
  comprobada durante el desarrollo: 6.4.6.
- Tailwind CSS: ^3.4.17.
- PostCSS y Autoprefixer.
- ESLint 9 y plugins de React.

BASE DE DATOS Y ENTORNO
- MariaDB 10.1.38 en el entorno original.
- XAMPP para el entorno local (Apache/PHP y MariaDB).
- phpMyAdmin para administrar la base de datos.
- MySQL Workbench no se utilizó como herramienta de trabajo.
- Visual Studio Code 1.83.1.
- Git y GitHub para control de versiones.

NOTA DE COMPATIBILIDAD
La versión MariaDB 10.1.38 del entorno original es antigua. Antes de
actualizarla, migrar el servidor o cambiar PHP, hacer una copia de
seguridad y comprobar compatibilidad de Doctrine, tipos de datos,
collations, SQL y dependencias. No actualizar componentes de producción
sin probar primero en una copia.


3. ESTRUCTURA GENERAL DEL REPOSITORIO
-------------------------------------
practicagest/
|
+-- backend/                  Aplicación Symfony y API.
+-- frontend/                 Aplicación React/Vite.
+-- database/
|   +-- gestion_practicas_database.sql
|                              Esquema SQL de la base de datos.
+-- README.txt                Este documento de documentación técnica.
|
El directorio frontend contiene además su propio README.md generado por
la plantilla inicial. Para la información técnica y funcional específica
del proyecto, prevalece este README de la raíz, salvo que ambos se
actualicen de forma coordinada.


4. BACKEND: ESTRUCTURA Y RESPONSABILIDAD DE LOS ARCHIVOS
-------------------------------------------------------

4.1. Archivos de raíz de backend/
- composer.json: declara versión mínima de PHP, paquetes Symfony,
  Doctrine, autoload PSR-4 y scripts de Composer.
- composer.lock: fija las versiones exactas instaladas. No editarlo
  manualmente; se actualiza mediante Composer.
- .env: valores de entorno de ejemplo y configuración no secreta.
- .env.local: configuración local que puede contener datos privados.
  No compartir ni subir sus secretos.
- .gitignore: archivos y carpetas que Git debe ignorar.
- .editorconfig: convenciones básicas de edición.
- symfony.lock: registro de recetas instaladas por Symfony Flex.
- bin/console: entrada de comandos Symfony.
- public/index.php: punto de entrada HTTP de Symfony.
- src/Kernel.php: núcleo de arranque de Symfony.
- templates/base.html.twig: plantilla Twig base disponible en el backend.
  La interfaz principal se construye en React.

4.2. Configuración de backend/config/
- bundles.php: registra los bundles de Symfony y Doctrine.
- routes.yaml: importa automáticamente las rutas declaradas mediante
  atributos #[Route] en los controladores.
- services.yaml: configuración de servicios; activa autowiring y
  autoconfiguration y registra las clases de src/.
- preload.php: configuración de precarga PHP.
- reference.php: archivo de referencia/configuración generado; no es
  normalmente el lugar donde implementar lógica funcional.

config/packages/
- doctrine.yaml: conexión DBAL a través de DATABASE_URL y configuración
  del ORM/mapeo de entidades.
- doctrine_migrations.yaml: configuración de Doctrine Migrations.
- framework.yaml: configuración del framework Symfony.
- security.yaml: proveedor de usuarios, autenticador, jerarquía de roles,
  firewalls y reglas de acceso a las rutas.
- routing.yaml: configuración del sistema de rutas.
- cache.yaml: configuración de caché.
- property_info.yaml: configuración del componente PropertyInfo.
- twig.yaml: configuración de Twig.

Otros archivos de configuración:
- config/routes/framework.yaml y config/routes/security.yaml:
  rutas de los componentes/framework correspondientes.
- config/packages/security.yaml.bak: copia de seguridad antigua.
  No se carga como configuración activa por el mero hecho de existir.
  No restaurar sin comparar con security.yaml.
- migrations/.gitignore: mantiene la carpeta de migraciones en Git.
  En la versión documentada no se observan migraciones de aplicación
  creadas; el esquema SQL de database/ es la referencia disponible.

4.3. Controladores backend/src/Controller/
Los controladores reciben peticiones HTTP, aplican validaciones y reglas
de negocio y devuelven respuestas JSON.

- AsignacionController.php:
  gestión general de asignaciones para administración (listar, detalle,
  crear y actualizar) y operaciones personales del becario (consultar
  sus asignaciones y cambiar el estado permitido de una asignación).
  La operación del becario debe comprobar que la asignación pertenece
  al becario autenticado. No eliminar esa comprobación de propiedad.

- BecarioController.php:
  listado, detalle, creación y actualización de becarios; consulta del
  perfil del becario autenticado; generación de nombre de usuario y
  contraseña temporal al crear una cuenta vinculada, según la lógica
  actual.

- TareaController.php:
  listado, detalle, creación y actualización de tareas.

- UsuarioController.php:
  listado y creación de usuarios; activación/desactivación de cuentas
  y restablecimiento de contraseña. Mantiene reglas para evitar
  deshabilitar la propia cuenta o dejar el sistema sin administradores
  activos (comprobar siempre el código vigente antes de modificar).

- LoginController.php:
  endpoint de entrada de sesión. El proceso de autenticación real se
  delega al autenticador personalizado.

- LogoutController.php:
  cierre de sesión.

- PasswordController.php:
  cambio de contraseña autenticado.

- LoginController.php.bak:
  copia de seguridad antigua. No es el controlador activo.

4.4. Entidades backend/src/Entity/
Las entidades Doctrine representan las tablas y relaciones principales.

- Becario.php -> tabla becarios:
  datos personales, contacto, formación, periodo de prácticas, estado,
  responsable y relación con asignaciones.

- Tarea.php -> tabla tareas:
  nombre, descripción, prioridad, categoría y relación con asignaciones.

- Asignacion.php -> tabla asignaciones:
  relación con un becario y una tarea, fecha de asignación, fechas de
  inicio/fin, estado y observaciones.

- Usuario.php -> tabla usuarios:
  credenciales, correo, rol administrativo, indicador de cambio
  obligatorio de contraseña, estado activo y relación opcional con
  un becario. Implementa las interfaces de usuario y autenticación
  de contraseñas de Symfony.

Las relaciones se definen mediante atributos ORM. Al cambiar una
relación o una columna, revisar conjuntamente entidad, esquema SQL,
controladores, serialización JSON y frontend.

4.5. Seguridad, eventos y comandos
- Security/LoginAuthenticator.php:
  autenticador personalizado. Interpreta la petición de login, valida
  credenciales y gestiona éxito o fallo de autenticación.

- Security/UsuarioChecker.php:
  comprobaciones adicionales del usuario durante la autenticación
  (por ejemplo, impedir acceso a cuentas no activas).

- EventSubscriber/CambioPasswordObligatorioSubscriber.php:
  suscriptor que controla el requisito de cambio de contraseña cuando
  la cuenta lo tiene marcado.

- Command/ResetUserPasswordCommand.php:
  comando Symfony para restablecer contraseña desde consola. Revisar
  sus opciones y validaciones antes de utilizarlo en una base real.

4.6. Archivos de diagnóstico
En backend/ existen varios archivos diagnostico_*.php
(diagnostico_compile.php, diagnostico_configuracion.php,
diagnostico_contenedor.php, diagnostico_directorios.php,
diagnostico_entorno.php, diagnostico_entorno_compile.php,
diagnostico_kernel.php, diagnostico_kernel_final.php,
diagnostico_metodos_kernel.php, diagnostico_pases.php,
diagnostico_servicios.php y diagnostico_traits.php).

Son herramientas auxiliares creadas durante la investigación de
problemas del entorno Symfony/PHP. No forman parte de los controladores
ni de las rutas normales de la aplicación. Antes de ejecutarlos,
revisar su contenido; antes de borrarlos, confirmar que ya no son
necesarios para reproducir o diagnosticar incidencias.


5. FRONTEND: ESTRUCTURA Y RESPONSABILIDAD DE LOS ARCHIVOS
---------------------------------------------------------

5.1. Archivos principales de frontend/
- package.json: dependencias y scripts npm.
- package-lock.json: versiones exactas resueltas por npm. No editar
  manualmente.
- index.html: documento HTML de entrada de Vite.
- vite.config.js: plugin React y proxy de /api hacia
  http://127.0.0.1:8000 durante desarrollo.
- tailwind.config.js: archivos donde Tailwind busca clases y tema.
- postcss.config.js: configuración de PostCSS/Tailwind.
- eslint.config.js: reglas de análisis estático.
- .gitignore: exclusiones de Git.
- public/images/logo-ayuntamiento.svg: logotipo utilizado por la interfaz.
- README.md: documentación inicial de la plantilla frontend.

5.2. Entrada y aplicación
- src/main.jsx: punto de entrada React; monta la aplicación y carga CSS.
- src/App.jsx: componente principal. Gestiona navegación de alto nivel,
  login, cambio obligatorio de contraseña, sesión y cierre de sesión,
  y decide qué panel mostrar según el usuario autenticado.
- src/App.css: estilos asociados al componente raíz.
- src/index.css: estilos globales y directivas/base de Tailwind.
- src/App.jsx.backup: copia antigua de App.jsx; no es el componente activo.

5.3. Layouts
- src/layouts/AdminLayout.jsx:
  estructura visual y navegación de la zona administrativa.
- src/layouts/BecarioLayout.jsx:
  estructura visual y navegación del panel del becario.

5.4. Componentes administrativos
- components/admin/AdminHeader.jsx:
  cabecera del área administrativa.
- components/admin/AdminSidebar.jsx:
  menú lateral y selección de sección.
- components/admin/Paginacion.jsx:
  componente reutilizable de paginación.
- components/admin/asignaciones/AsignacionForm.jsx:
  formulario de alta/edición de asignaciones.
- components/admin/becarios/BecarioForm.jsx:
  formulario de alta/edición de becarios.
- components/admin/tareas/TareaForm.jsx:
  formulario de alta/edición de tareas.
- components/admin/usuarios/UsuarioForm.jsx:
  formulario de creación de usuarios administradores y validación
  de sus datos/contraseña.

5.5. Secciones administrativas
Todas están en src/pages/admin/sections/:
- DashboardSection.jsx: inicio administrativo e indicadores, elementos
  que requieren atención y próximos acontecimientos.
- BecariosSection.jsx: listado, búsqueda, filtros, paginación y gestión
  de becarios; coordina el formulario y la creación vinculada de cuenta.
- TareasSection.jsx: gestión de tareas, filtros y paginación.
- AsignacionesSection.jsx: gestión de asignaciones, filtros, estados
  y paginación.
- CalendarioSection.jsx: calendario administrativo de periodos de
  asignación y consulta/edición relacionada.
- InformesSection.jsx: estadísticas e informes calculados a partir de
  los datos recibidos.
- UsuariosSection.jsx: administración de cuentas, filtros, estado,
  creación de administradores y restablecimiento de contraseña.

src/pages/admin/AdminPage.jsx:
  reúne las secciones administrativas y selecciona cuál mostrar.

5.6. Panel del becario
- src/components/becario/BecarioHeader.jsx:
  cabecera y navegación del becario.
- src/pages/becario/BecarioPage.jsx:
  contiene las vistas del panel del becario: inicio, tareas/asignaciones,
  calendario y perfil. Carga únicamente datos personales mediante los
  endpoints del becario y permite las transiciones de estado autorizadas.

5.7. Componentes comunes
- src/components/commons/Alert.jsx:
  mensajes de error, aviso o éxito reutilizables.
- src/components/commons/LoadingSpinner.jsx:
  indicador reutilizable de carga.

5.8. Comunicación con el backend
- src/services/api.js:
  concentra las peticiones fetch a la API. Define API_BASE='/api',
  credenciales same-origin, cabeceras, tratamiento de respuestas y
  métodos para becarios, tareas, asignaciones, usuarios, perfil y
  acciones del becario.

Cuando se añada o cambie un endpoint:
1) modificar/crear la ruta y método del controlador Symfony;
2) revisar las reglas de acceso de security.yaml;
3) añadir o actualizar el método correspondiente en api.js;
4) utilizarlo desde la sección/componente React;
5) validar respuestas, errores y permisos desde ambos tipos de cuenta.


6. MODELO DE DATOS Y REGLAS DE NEGOCIO
--------------------------------------
El esquema SQL disponible está en:
database/gestion_practicas_database.sql

En la versión documentada contiene el esquema de las tablas principales,
sin datos de ejemplo:
- becarios
- tareas
- asignaciones
- usuarios

Relaciones conceptuales:
- Un becario puede tener varias asignaciones.
- Una tarea puede aparecer en varias asignaciones.
- Cada asignación vincula un becario con una tarea.
- Una cuenta de usuario puede estar vinculada a un becario; también
  existen cuentas administrativas sin becario asociado.

Antes de importar el SQL en una instalación nueva:
- crear una copia de seguridad si ya existe una base;
- comprobar nombre de base de datos, charset y collation;
- revisar las claves foráneas;
- no importar el esquema sobre una base con datos reales sin plan
  de migración.

Estados funcionales conocidos:
Becarios:
- activo
- finalizado
- pendiente
- baja
- suspendido

Asignaciones:
- asignada (pendiente para el becario)
- en_progreso (en curso)
- completada
- cancelada

Reglas de cambio de estado en el panel del becario:
- asignada -> en_progreso o completada.
- en_progreso -> completada.
- completada y cancelada -> no se pueden reabrir ni modificar desde
  las acciones del becario.
- el becario no modifica las fechas fijadas por administración.
- la fecha de fin es prevista; si pasa, la interfaz puede mostrar
  “Fuera de plazo”, pero eso no cambia automáticamente el estado.

Prioridades y categorías de tareas se gestionan desde el área
administrativa. Consultar TareaForm.jsx y TareaController.php para
los valores/validaciones exactos vigentes.


7. AUTENTICACIÓN Y PERMISOS
---------------------------
La entidad Usuario es el proveedor de usuarios de Symfony y el login
se realiza mediante LoginAuthenticator.

Jerarquía:
- ROLE_ADMIN hereda ROLE_USER.
- ROLE_USER representa el acceso autenticado general.
- Las reglas concretas de cada endpoint están en
  backend/config/packages/security.yaml.

Resumen funcional:
- Administración: gestiona becarios, tareas, asignaciones, usuarios,
  calendario e informes.
- Becario: consulta sus propias asignaciones y perfil; puede cambiar
  el estado de sus asignaciones dentro de las transiciones permitidas.

IMPORTANTE PARA SEGURIDAD
- No confiar únicamente en ocultar botones o secciones en React.
- Las restricciones deben estar aplicadas también en Symfony.
- En operaciones personales, filtrar por el usuario/becario autenticado,
  no solo por el ID recibido desde el navegador.
- No devolver datos de otros becarios desde endpoints personales.
- No rebajar reglas de security.yaml para solucionar un error visual.
- No almacenar contraseñas en texto plano; utilizar el hasher de Symfony.
- Proteger .env.local y cualquier exportación que contenga datos reales.


8. INSTALACIÓN Y PUESTA EN MARCHA EN LOCAL
------------------------------------------
Esta guía cubre exclusivamente la instalación y ejecución del proyecto
en un equipo local de desarrollo. No describe el despliegue en un servidor
ni la configuración de un entorno de producción. Si en el futuro se decide
desplegar la aplicación en un servidor, esa tarea deberá realizarla el
personal técnico de ASIR, siguiendo los procedimientos y requisitos del
Ayuntamiento.

Los comandos exactos dependen de las rutas instaladas en el ordenador
local. Sustituir php, composer y node por sus rutas reales si no están
en PATH.

REQUISITOS
- Windows compatible o entorno equivalente.
- XAMPP o servidor equivalente con MariaDB/MySQL.
- PHP >= 8.2 y extensiones requeridas por Composer/Symfony.
- Composer.
- Node.js y npm compatibles con Vite 6.
- Git.
- Acceso al repositorio.
PASO 1. Obtener el código
  git clone https://github.com/alejandropolobarranco-code/practicagest.git
  cd practicagest
  git checkout feature/integrar-symfony

Para reproducir exactamente la versión documentada:
  git checkout v2.4.0

PASO 2. Preparar backend
  cd backend
  composer install

Crear/configurar .env.local con los valores del nuevo entorno. Definir
DATABASE_URL para la base de datos local y revisar que server_version
coincida con el servidor MariaDB/MySQL utilizado.

No copiar el .env.local de otra persona si contiene credenciales.
No guardar secretos en Git.

PASO 3. Preparar la base de datos
- Iniciar MariaDB desde XAMPP.
- Crear la base de datos que se haya configurado en DATABASE_URL.
- Importar database/gestion_practicas_database.sql desde phpMyAdmin
  o una herramienta compatible.
- Verificar que las tablas y relaciones se hayan creado correctamente.

PASO 4. Preparar frontend
Desde la raíz del repositorio:
  cd frontend
  npm install

PASO 5. Arranque
- Iniciar el backend Symfony en 127.0.0.1:8000, ya que vite.config.js
  reenvía /api a esa dirección.
- Iniciar el frontend desde frontend/:
  npm run dev

La forma concreta de arrancar Symfony depende de las herramientas
instaladas. Puede utilizarse Symfony CLI o el servidor PHP integrado,
configurando correctamente el enrutamiento hacia public/index.php.
No asumir que el servidor Apache de XAMPP está usando el mismo puerto.

PASO 6. Acceso
Abrir la URL local que indique Vite en la consola. Utilizar una cuenta
administrativa válida existente o crearla mediante el procedimiento
autorizado de instalación. El SQL de esquema no incluye usuarios ni
contraseñas iniciales.


9. COMANDOS ÚTILES DE MANTENIMIENTO
-----------------------------------
BACKEND (ejecutar desde backend/):
  php bin/console
  php bin/console debug:router
  php bin/console lint:yaml config/packages/security.yaml
  php -l src/Controller/AsignacionController.php
  php -l src/Controller/BecarioController.php

Si PHP no está en PATH, utilizar la ruta completa al ejecutable php.exe.

FRONTEND (ejecutar desde frontend/):
  npm install
  npm run dev
  npm run build
  npm run lint
  npm run preview

GIT (desde la raíz):
  git status
  git diff
  git diff --check
  git log --oneline -10
  git tag --list

Antes de entregar cambios:
- comprobar sintaxis PHP de los archivos modificados;
- comprobar YAML cuando se cambie configuración;
- ejecutar npm run build;
- revisar git diff y git status;
- probar manualmente login, logout y permisos de administrador/becario;
- no incluir archivos temporales o secretos en el commit.


10. RESOLUCIÓN INICIAL DE PROBLEMAS
-----------------------------------
No conecta con la base de datos:
- comprobar que MariaDB está iniciado;
- comprobar host, puerto, nombre de base, usuario y contraseña de
  DATABASE_URL en .env.local;
- verificar server_version en doctrine.yaml;
- comprobar que el esquema está importado.

La interfaz muestra errores de API o respuestas 404:
- comprobar que Symfony está escuchando en 127.0.0.1:8000;
- comprobar el proxy /api de vite.config.js;
- ejecutar php bin/console debug:router;
- revisar método HTTP, ruta y prefijo /api;
- comprobar que el frontend llama al método correcto de api.js.

Error 401/403:
- comprobar si existe sesión autenticada;
- comprobar el usuario y su estado activo;
- revisar ROLE_ADMIN/ROLE_USER y access_control en security.yaml;
- comprobar que la operación no esté restringida a otro rol.

Error al iniciar sesión:
- revisar LoginAuthenticator.php, UsuarioChecker.php y la entidad Usuario;
- verificar que la contraseña almacenada fue generada con el hasher
  Symfony y que la cuenta está activa.

El frontend no compila:
- ejecutar npm install si faltan dependencias;
- revisar el mensaje concreto de npm run build;
- comprobar imports y rutas de los componentes;
- evitar borrar package-lock.json para “arreglar” dependencias sin
  investigar primero.

Cambios de entidad o base de datos:
- hacer copia de seguridad;
- revisar el SQL y las relaciones;
- comprobar que controladores y frontend siguen usando los mismos
  nombres/campos;
- planificar migración si ya hay datos reales.


11. GIT, VERSIONES Y ESTADO PUBLICADO
-------------------------------------
Repositorio:
https://github.com/alejandropolobarranco-code/practicagest

Rama de trabajo conocida:
feature/integrar-symfony

Última versión publicada documentada:
v2.4.0
Commit: e0b1454
Mensaje: funcionalidad: completar panel del becario y mejorar perfil

Historial de etiquetas conocido:
- v1.0.0
- v2.0.0
- v2.1.0
- v2.2.0
- v2.3.0
- v2.4.0

Antes de empezar:
  git status
  git pull origin feature/integrar-symfony

Antes de crear una versión:
- validar backend y frontend;
- revisar los cambios preparados;
- crear un commit con mensaje descriptivo;
- crear una etiqueta nueva solo cuando la versión esté lista;
- publicar rama y etiqueta.

No reutilizar una etiqueta publicada para una versión diferente.


12. LIMITACIONES CONOCIDAS Y MEJORAS FUTURAS
--------------------------------------------
Los siguientes puntos deben revisarse antes de considerarlos resueltos:

- Persistencia de sesión al recargar la página: durante el desarrollo
  se observó que F5 podía devolver al login. Se aplazó su corrección.
  Revisar configuración de cookies, sesión, firewall y comportamiento
  del navegador.

- Recuperación de contraseña por correo: no está implementado el flujo
  de envío por email. No hay Symfony Mailer configurado para ese proceso.
  Su implantación depende de disponer de un servicio/cuenta de correo
  autorizado por la organización.

- Modo mantenimiento: se planteó permitir el acceso de becarios a una
  pantalla informativa mientras administración conserva el acceso.
  Quedó aplazado.

- Pruebas automatizadas: no se identificó una suite de pruebas de
  aplicación configurada en la estructura revisada. Conviene añadir
  pruebas unitarias y funcionales, especialmente para permisos,
  transiciones de estado, creación de usuarios y restricciones de
  administración.

- Revisión de seguridad: auditar CSRF/sesiones según el modo de
  autenticación, validación de entradas, exposición de datos, políticas
  de contraseñas, cookies y configuración de producción.

- Archivos auxiliares y copias: revisar los diagnostico_*.php,
  archivos .bak y App.jsx.backup para decidir si deben conservarse
  en una carpeta de documentación/herramientas o retirarse.

- Compatibilidad y despliegue: el proyecto se desarrolló en un entorno
  local con versiones concretas y MariaDB antiguo. Antes de desplegar
  en otro servidor, realizar una prueba de instalación y migración.

Este listado no sustituye una auditoría técnica. Añadir aquí cualquier
incidencia descubierta y registrar la versión en la que se corrija.


13. RECOMENDACIONES PARA QUIEN CONTINÚE EL DESARROLLO
-----------------------------------------------------
1. Leer primero este documento y revisar git status.
2. Trabajar en una rama propia para cambios importantes.
3. No modificar simultáneamente entidad, SQL y frontend sin revisar
   el contrato de datos entre las tres capas.
4. Mantener las reglas de autorización en Symfony.
5. Evitar duplicar lógica de llamadas HTTP fuera de services/api.js.
6. Reutilizar componentes comunes y formularios existentes.
7. Probar con una cuenta de administración y otra de becario.
8. No probar cambios destructivos con datos reales.
9. Hacer copia de seguridad antes de tocar la base de datos.
10. Actualizar este README cuando cambie la estructura o el modo de
    instalación.

FIN DEL DOCUMENTO
============================================================
