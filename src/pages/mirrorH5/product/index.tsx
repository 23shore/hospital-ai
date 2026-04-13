/* eslint-disable */
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'umi';
import { message } from 'antd';
import defaultProductImg from '@/assets/image/mirrorH5/default-image.png';
import NoData from '@/components/NoData';
import './index.less';
import { getGoodDetail } from '@/services/mirrorH5';

type DetailBlock = {
  title?: string;
  content?: string;
};

const formatPrice = (price: string | number | undefined | null) => {
  if (price === undefined || price === null || price === '') {
    return '';
  }
  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice)) {
    return `${price}`;
  }
  return numericPrice.toFixed(2);
};

const normalizeGallery = (product: any) => {
  const possibleList =
    product?.mediaList ||
    product?.gallery ||
    product?.images ||
    product?.imageList ||
    product?.pictureList ||
    [];
  if (Array.isArray(possibleList) && possibleList.length > 0) {
    const normalized = possibleList
      .map((item: any) => {
        if (!item) return null;
        if (typeof item === 'string') return item;
        return item?.url || item?.cover || item?.src || item?.imageUrl || null;
      })
      .filter(Boolean);
    if (normalized.length > 0) {
      return normalized;
    }
  }
  if (product?.coverUrl) return [product.coverUrl];
  if (product?.image) return [product.image];
  return [defaultProductImg];
};

const normalizeTags = (product: any) => {
  if (Array.isArray(product?.tags)) return product.tags;
  if (Array.isArray(product?.tagList)) return product.tagList;
  if (typeof product?.tags === 'string') {
    return product.tags
      .split(/[,\s]/)
      .map((tag: string) => tag.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeDetailSections = (product: any): DetailBlock[] => {
  const normalizeItem = (item: any): DetailBlock | null => {
    if (!item) return null;
    if (typeof item === 'string') {
      const [title, ...rest] = item.split('：');
      if (rest.length > 0) {
        return { title, content: rest.join('：') };
      }
      return { content: item };
    }
    if (typeof item === 'object') {
      if (item.title || item.name) {
        return { title: item.title || item.name, content: item.content || item.value || item.desc || '' };
      }
      const keys = Object.keys(item);
      if (keys.length === 1) {
        return { title: keys[0], content: item[keys[0]] };
      }
    }
    return null;
  };

  if (Array.isArray(product?.detailSections)) {
    return product.detailSections.map(normalizeItem).filter(Boolean) as DetailBlock[];
  }
  if (Array.isArray(product?.detailList)) {
    return product.detailList.map(normalizeItem).filter(Boolean) as DetailBlock[];
  }
  if (product?.detailMap && typeof product.detailMap === 'object') {
    return Object.keys(product.detailMap)
      .map(key => normalizeItem({ title: key, content: product.detailMap[key] }))
      .filter(Boolean) as DetailBlock[];
  }
  const detailText = product?.detailText || product?.detail || product?.description;
  if (typeof detailText === 'string' && detailText.trim()) {
    return detailText
      .split(/\n+/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(normalizeItem)
      .filter(Boolean) as DetailBlock[];
  }
  return [];
};

const normalizeListValue = (value: any) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map(item => {
        if (!item) return '';
        if (typeof item === 'string') return item.trim();
        if (typeof item === 'object') {
          const str = item?.text || item?.title || item?.name || item?.desc || item?.value;
          if (str && item?.content) {
            return `${str}：${item.content}`;
          }
          return str || '';
        }
        return '';
      })
      .map(text => (typeof text === 'string' ? text.trim() : ''))
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[\n,，；;·•]/)
      .map(text => text.trim())
      .filter(Boolean);
  }
  if (typeof value === 'object') {
    return Object.keys(value)
      .map(key => `${key}：${value[key]}`)
      .filter(Boolean);
  }
  return [];
};

const normalizeListField = (product: any, fields: string[]) => {
  if (!product) return [];
  for (const field of fields) {
    const list = normalizeListValue(product?.[field]);
    if (list.length) return list;
  }
  return [];
};

const normalizeInfoItems = (product: any) => {
  if (!product) return [];
  const candidates = [
    { label: '品牌', value: product?.brand || product?.brandName },
    { label: '规格', value: product?.specification || product?.spec || product?.size },
    { label: '产地', value: product?.origin || product?.place || product?.placeOfOrigin },
    { label: '保质期', value: product?.shelfLife || product?.period },
    { label: '库存', value: product?.stock ? `${product.stock}` : '' },
    { label: '发货地', value: product?.dispatch || product?.shipFrom || product?.delivery },
  ];
  return candidates.filter(item => item.value);
};


const ProductDetail = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('productId') || '';
  const [product, setProduct] = useState<any | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const getDetail = async (id: string) => {
    const result: any = await getGoodDetail({ id });
    if (result.resultCode === '0') {
      setProduct(result.resultObject);
    } else {
      message.error(result.resultMsg);
    }
  };

  useEffect(() => {
    if (!productId) return;
    try {
      getDetail(productId);
    } catch (error) {
      console.warn('获取商品详情失败', error);
    }
  }, [productId]);

  useEffect(() => {
    document.title = product?.name ? `${product.name}` : '商品详情';
  }, [product?.name]);

  const galleryList = useMemo(() => normalizeGallery(product || {}), [product]);
  const tags = useMemo(() => normalizeTags(product || {}), [product]);
  const detailSections = useMemo(() => normalizeDetailSections(product || {}), [product]);
  const highlightList = useMemo(
    () => normalizeListField(product, ['highlights', 'highlightList', 'sellingPoints', 'featureList', 'features']),
    [product],
  );
  const effectList = useMemo(
    () => normalizeListField(product, ['effectList', 'efficacy', 'benefits', 'effects', 'effectDesc']),
    [product],
  );
  const infoItems = useMemo(() => normalizeInfoItems(product), [product]);

  const detailHtml =
    product?.detailHtml || product?.richContent || product?.detailRichText || product?.contentHtml || '';
  const description = product?.description || product?.subTitle || product?.summary || '';
  const salesText =
    product?.salesText ||
    product?.saleDesc ||
    product?.salesDesc ||
    (product?.salesVolume ? `已售${product.salesVolume}` : product?.salesCount ? `已售${product.salesCount}` : '');
  const priceText =
    product?.price !== undefined && product?.price !== null
      ? formatPrice(product.price)
      : product?.priceText || product?.salePriceText || '';

  const handleBuyNow = () => {
    if (product?.buyUrl || product?.jumpUrl) {
      window.location.href = product?.buyUrl || product?.jumpUrl;
      return;
    }
    message.info('暂未配置购买链接');
  };

  if (!productId) {
    return (
      <div className="product-detail-page">
        <div className="product-placeholder">
          <NoData text="未找到商品信息" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="product-placeholder">
          <NoData text="暂无商品详情" />
        </div>
      </div>
    );
  }

  const priceDisplay = priceText ? (String(priceText).includes('¥') ? String(priceText) : `¥${priceText}`) : '--';

  return (
    <div className="product-detail-page">
      <section className="product-media">
        <div className="product-media__main">
          <img src={galleryList[activeImageIndex]} alt={product?.name} className="product-media__cover" />
          {galleryList.length > 1 && (
            <div className="product-media__indicator">
              {activeImageIndex + 1}/{galleryList.length}
            </div>
          )}
        </div>
        {galleryList.length > 1 && (
          <div className="product-media__thumbs">
            {galleryList.map((img, index) => (
              <button
                type="button"
                key={`${img}-${index}`}
                className={`product-media__thumb ${index === activeImageIndex ? 'is-active' : ''}`}
                onClick={() => setActiveImageIndex(index)}
                aria-label={`预览第${index + 1}张`}
              >
                <img src={img} alt={`${product?.name || '商品'}-${index + 1}`} />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="product-card product-card--info">
        <div className="product-card__title-row">
          <h1 className="product-name">{product?.name || '商品详情'}</h1>
          {salesText ? <span className="product-sale-tag">{salesText}</span> : null}
        </div>
        {description ? <p className="product-desc">{description}</p> : null}
        {tags.length > 0 ? (
          <div className="product-tags">
            {tags.map((tag: string) => (
              <span key={tag} className="product-tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        <div className="product-price-inline">
          <span className="product-price-inline__label">参考价</span>
          <span className="product-price-inline__value">{priceDisplay}</span>
        </div>
      </section>

      {infoItems.length > 0 && (
        <section className="product-card">
          <div className="product-section-title">
            <span className="product-section-title__line" />
            核心信息
          </div>
          <div className="product-info-grid">
            {infoItems.map(item => (
              <div key={item.label} className="product-info-item">
                <div className="product-info-item__label">{item.label}</div>
                <div className="product-info-item__value">{item.value}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="product-card">
        <div className="product-section-title">
          <span className="product-section-title__line" />
          商品详情
        </div>
        {detailHtml ? (
          <div className="product-detail-rich" dangerouslySetInnerHTML={{ __html: detailHtml }} />
        ) : detailSections.length > 0 ? (
          detailSections.map((section, index) => (
            <div key={`${section?.title || 'section'}-${index}`} className="product-detail-item">
              {section?.title ? <span className="product-detail-item__title">{section.title}：</span> : null}
              {section?.content}
            </div>
          ))
        ) : highlightList.length + effectList.length > 0 ? (
          <>
            {highlightList.map(item => (
              <div key={`highlight-${item}`} className="product-detail-item">
                <span className="product-detail-item__title">亮点：</span>
                {item}
              </div>
            ))}
            {effectList.map(item => (
              <div key={`effect-${item}`} className="product-detail-item">
                <span className="product-detail-item__title">功效：</span>
                {item}
              </div>
            ))}
          </>
        ) : (
          <NoData text="暂无商品详情" />
        )}
      </section>

      <div className="product-bottom-bar">
        <div className="product-bottom-bar__price">
          <span className="product-bottom-bar__label">参考价</span>
          <span className="product-bottom-bar__value">{priceDisplay}</span>
        </div>
        <button type="button" className="product-bottom-bar__btn" onClick={handleBuyNow}>
          立即购买
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;

