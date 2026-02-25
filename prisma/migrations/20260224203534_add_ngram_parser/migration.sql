-- CreateIndex
CREATE FULLTEXT INDEX `product_name_idx` ON `product`(`name`) WITH PARSER ngram;;
