/*
  Warnings:

  - You are about to drop the `autorizaciones` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `grupos_familiares` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `integrantes_grupo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `permisos` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `personas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `rol_permiso` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `usuario_grupo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `usuarios` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `autorizaciones` DROP FOREIGN KEY `autorizaciones_idGrupo_fkey`;

-- DropForeignKey
ALTER TABLE `autorizaciones` DROP FOREIGN KEY `autorizaciones_idPersonaObjetivo_fkey`;

-- DropForeignKey
ALTER TABLE `autorizaciones` DROP FOREIGN KEY `autorizaciones_idUsuario_fkey`;

-- DropForeignKey
ALTER TABLE `integrantes_grupo` DROP FOREIGN KEY `integrantes_grupo_idGrupo_fkey`;

-- DropForeignKey
ALTER TABLE `integrantes_grupo` DROP FOREIGN KEY `integrantes_grupo_idPersona_fkey`;

-- DropForeignKey
ALTER TABLE `rol_permiso` DROP FOREIGN KEY `rol_permiso_idPermiso_fkey`;

-- DropForeignKey
ALTER TABLE `rol_permiso` DROP FOREIGN KEY `rol_permiso_idRol_fkey`;

-- DropForeignKey
ALTER TABLE `usuario_grupo` DROP FOREIGN KEY `usuario_grupo_idGrupo_fkey`;

-- DropForeignKey
ALTER TABLE `usuario_grupo` DROP FOREIGN KEY `usuario_grupo_idRol_fkey`;

-- DropForeignKey
ALTER TABLE `usuario_grupo` DROP FOREIGN KEY `usuario_grupo_idUsuario_fkey`;

-- DropForeignKey
ALTER TABLE `usuarios` DROP FOREIGN KEY `usuarios_idPersona_fkey`;

-- DropTable
DROP TABLE `autorizaciones`;

-- DropTable
DROP TABLE `grupos_familiares`;

-- DropTable
DROP TABLE `integrantes_grupo`;

-- DropTable
DROP TABLE `permisos`;

-- DropTable
DROP TABLE `personas`;

-- DropTable
DROP TABLE `rol_permiso`;

-- DropTable
DROP TABLE `roles`;

-- DropTable
DROP TABLE `usuario_grupo`;

-- DropTable
DROP TABLE `usuarios`;

-- CreateTable
CREATE TABLE `Familia` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Familia_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Miembro` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `familiaId` INTEGER NOT NULL,
    `nombres` VARCHAR(191) NOT NULL,
    `apellidos` VARCHAR(191) NOT NULL,
    `tipoDocumento` VARCHAR(191) NOT NULL,
    `numeroDocumento` VARCHAR(191) NOT NULL,
    `fechaNacimiento` DATETIME(3) NOT NULL,
    `sexoBiologico` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `rolFamiliar` VARCHAR(191) NOT NULL,
    `permisosDissarm` VARCHAR(191) NOT NULL,
    `grupoSanguineo` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Miembro_numeroDocumento_key`(`numeroDocumento`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Miembro` ADD CONSTRAINT `Miembro_familiaId_fkey` FOREIGN KEY (`familiaId`) REFERENCES `Familia`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
