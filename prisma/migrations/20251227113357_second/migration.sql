-- AlterTable
ALTER TABLE `product` ADD COLUMN `is_deactivated` BOOLEAN NULL DEFAULT false,
    ADD COLUMN `is_suspend` BOOLEAN NULL DEFAULT false;
