package com.microservices.product.service;

import com.microservices.product.dto.ProductRequest;
import com.microservices.product.model.Product;
import com.microservices.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public Page<Product> getAllProducts(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
        return productRepository.findAll(pageable);
    }

    public Page<Product> getByCategory(String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return productRepository.findByCategory(category, pageable);
    }

    public Page<Product> search(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return productRepository.search(query, pageable);
    }

    public Optional<Product> getById(Long id) {
        return productRepository.findById(id);
    }

    public Product create(ProductRequest req, Long userId) {
        Product product = Product.builder()
                .name(req.getName())
                .description(req.getDescription())
                .price(req.getPrice())
                .category(req.getCategory())
                .stock(req.getStock())
                .imageUrl(req.getImageUrl())
                .createdBy(userId)
                .build();
        return productRepository.save(product);
    }

    public Optional<Product> update(Long id, ProductRequest req) {
        return productRepository.findById(id).map(product -> {
            product.setName(req.getName());
            product.setDescription(req.getDescription());
            product.setPrice(req.getPrice());
            product.setCategory(req.getCategory());
            product.setStock(req.getStock());
            if (req.getImageUrl() != null) {
                product.setImageUrl(req.getImageUrl());
            }
            return productRepository.save(product);
        });
    }

    public boolean delete(Long id) {
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<String> getCategories() {
        return productRepository.findDistinctCategory();
    }
}
