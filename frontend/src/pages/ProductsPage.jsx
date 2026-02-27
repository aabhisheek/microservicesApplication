import { useState, useEffect, useCallback } from "react";
import { productsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import ProductForm from "../components/ProductForm";

export default function ProductsPage() {
  const { isAuth } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 12 };
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await productsApi.list(params);
      setProducts(res.data.content || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    productsApi.categories().then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    await productsApi.delete(id);
    fetchProducts();
  }

  function openEdit(p) { setEditProduct(p); setShowForm(true); }
  function openCreate() { setEditProduct(null); setShowForm(true); }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        {isAuth && (
          <button className="btn btn-primary" onClick={openCreate}>
            + Add Product
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            color: "var(--text)",
            padding: "9px 14px",
            fontSize: 14,
            flex: "1 1 200px",
          }}
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(0); }}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            color: "var(--text)",
            padding: "9px 14px",
            fontSize: 14,
          }}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 80, color: "var(--text-muted)" }}>
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80, color: "var(--text-muted)" }}>
          No products found.{" "}
          {isAuth && (
            <button
              style={{ color: "var(--primary)", background: "none", border: "none", cursor: "pointer" }}
              onClick={openCreate}
            >
              Add the first one!
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isAuth={isAuth}
              onEdit={() => openEdit(p)}
              onDelete={() => handleDelete(p.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Prev
          </button>
          <span style={{ lineHeight: "32px", fontSize: 14, color: "var(--text-muted)" }}>
            Page {page + 1} / {totalPages}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {/* Create / Edit modal */}
      {showForm && (
        <ProductForm
          product={editProduct}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); fetchProducts(); }}
        />
      )}
    </div>
  );
}

function ProductCard({ product, isAuth, onEdit, onDelete }) {
  return (
    <div
      className="card"
      style={{ display: "flex", flexDirection: "column", gap: 12 }}
    >
      {product.imageUrl && (
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }}
        />
      )}
      <div>
        <span className="badge badge-primary">{product.category}</span>
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{product.name}</h3>
      <p style={{ fontSize: 13, color: "var(--text-muted)", flex: 1 }}>
        {product.description?.slice(0, 90)}{product.description?.length > 90 ? "…" : ""}
      </p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: "var(--secondary)" }}>
          ${parseFloat(product.price).toFixed(2)}
        </span>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Stock: {product.stock}
        </span>
      </div>
      {isAuth && (
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={onEdit}>
            Edit
          </button>
          <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={onDelete}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
