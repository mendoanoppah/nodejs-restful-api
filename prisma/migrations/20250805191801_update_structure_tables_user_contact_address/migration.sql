/*
  Warnings:

  - You are about to alter the column `postal_code` on the `addresses` table. The data in that column could be lost. The data in that column will be cast from `VarChar(20)` to `VarChar(10)`.
  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE `contacts` DROP FOREIGN KEY `contacts_username_fkey`;

-- AlterTable
ALTER TABLE `addresses` MODIFY `city` VARCHAR(100) NULL,
    MODIFY `province` VARCHAR(100) NULL,
    MODIFY `country` VARCHAR(100) NOT NULL,
    MODIFY `postal_code` VARCHAR(10) NOT NULL;

-- AlterTable
ALTER TABLE `contacts` MODIFY `first_name` VARCHAR(100) NOT NULL,
    MODIFY `last_name` VARCHAR(100) NULL,
    MODIFY `email` VARCHAR(100) NULL,
    MODIFY `phone` VARCHAR(100) NULL,
    MODIFY `username` VARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE `users` DROP PRIMARY KEY,
    MODIFY `username` VARCHAR(100) NOT NULL,
    MODIFY `password` VARCHAR(100) NOT NULL,
    MODIFY `name` VARCHAR(100) NOT NULL,
    ADD PRIMARY KEY (`username`);

-- AddForeignKey
ALTER TABLE `contacts` ADD CONSTRAINT `contacts_username_fkey` FOREIGN KEY (`username`) REFERENCES `users`(`username`) ON DELETE RESTRICT ON UPDATE CASCADE;
