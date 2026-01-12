-- CreateTable
CREATE TABLE `Media` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `appUrl` VARCHAR(191) NULL,
    `type` VARCHAR(191) NOT NULL,
    `fileHash` VARCHAR(191) NOT NULL,
    `customId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `userId` VARCHAR(25) NOT NULL,
    `purpose` ENUM('PROFILE_PICTURE', 'TRIP_PHOTO', 'MESSAGE_ATTACHMENT', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `status` ENUM('ACTIVE', 'ARCHIVED', 'DELETED') NOT NULL DEFAULT 'ACTIVE',

    UNIQUE INDEX `Media_key_key`(`key`),
    INDEX `Media_userId_idx`(`userId`),
    INDEX `Media_fileHash_idx`(`fileHash`),
    INDEX `Media_type_idx`(`type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Media` ADD CONSTRAINT `Media_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
