import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    SafeAreaView,
    Dimensions,
    Alert,
    ImageBackground
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { showMessage } from 'react-native-flash-message';

// --- Local Imports ---
import { getProductById } from '../services/productService';
import { getActivePrice, getOriginalPrice, calculateAverageRating } from '../utils/productUtils';
import { addToCart, removeFromCart } from '../store/cartSlice';
import { addToWishlist, removeFromWishlist } from '../store/wishlistSlice';
import { components } from '../components';
import { theme } from '../constants';
import { svg } from '../svg';
import ImageModal from '../components/common/ImageModal';
import Reviews from '../components/review/Reviews';

const { width } = Dimensions.get('window');

const ProductScreen = () => {
    // --- Hooks ---
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const { productId } = route.params;

    // --- State ---
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [quantity, setQuantity] = useState(1); // New state for user-selected quantity
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isImageModalVisible, setImageModalVisible] = useState(false);

    // --- Data Fetching ---
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const data = await getProductById(productId);
            setProduct(data);
            if (data && data.Clothings && data.Clothings.length > 0) {
                const firstColor = data.Clothings[0].Color;
                setSelectedColor(firstColor);
                const firstSizeForColor = data.Clothings.find(clothing => clothing.Color?.Name === firstColor.Name)?.Size;
                setSelectedSize(firstSizeForColor || null);
            }
            setIsLoading(false);
        };
        fetchData();
    }, [productId]);

    // --- Redux State Subscriptions ---
    const cartList = useSelector(state => state.cart.list);
    const wishlist = useSelector(state => state.wishlist.list);

    // --- Memoized Calculations & Derived State ---
    const { availableColors, availableSizes, selectedVariant } = useMemo(() => {
        if (!product || !product.Clothings) return { availableColors: [], availableSizes: [], selectedVariant: null };
        const clothings = product.Clothings;
        const colors = [...new Map(clothings.map(clothing => [clothing.Color.Name, clothing.Color])).values()];
        const sizesForSelectedColor = clothings
            .filter(clothing => clothing.Color?.Name === selectedColor?.Name)
            .map(clothing => clothing.Size);
        const variant = clothings.find(clothing =>
            clothing.Color?.Name === selectedColor?.Name &&
            clothing.Size?.Name === selectedSize?.Name
        );
        return {
            availableColors: colors,
            availableSizes: sizesForSelectedColor,
            selectedVariant: variant
        };
    }, [product, selectedColor, selectedSize]);

    const itemInCart = selectedVariant ? cartList.find(item =>
        item.productId === product.documentId &&
        item.color === selectedColor?.Name &&
        item.size === selectedSize?.Name
    ) : null;
    const isWishlisted = product ? wishlist.some(item => item.productId === product.documentId) : false;

    // --- Event Handlers ---
    const handleColorSelect = (color) => {
        setSelectedColor(color);
        const firstAvailableSize = product.Clothings.find(clothing => clothing.Color?.Name === color.Name)?.Size;
        setSelectedSize(firstAvailableSize || null);
    };

    const handleSizeSelect = (size) => {
        setSelectedSize(size);
    };

    const handleQuantityChange = (increment) => {
        setQuantity(prev => Math.max(1, prev + increment));
    };

    const handleAddToCart = () => {
        if (!selectedVariant) {
            showMessage({ message: "Please select a variant.", type: "warning" });
            return;
        }
        const cartItem = {
            productId: product.documentId,
            name: product.Name,
            price: getActivePrice(product),
            size: selectedSize.Name,
            color: selectedColor.Name,
            image: product.Images[0]?.URL,
            quantity: quantity
        };
        dispatch(addToCart(cartItem));
        showMessage({ message: "Success", description: `${product.Name} added to cart.`, type: "success" });
    };

    const handleRemoveFromCart = () => {
        if (itemInCart) {
            dispatch(removeFromCart({
                productId: itemInCart.productId,
                color: itemInCart.color,
                size: itemInCart.size
            }));
        }
    };

    const handleWishlistToggle = () => {
        const finalPrice = getActivePrice(product);
        const originalPrice = getOriginalPrice(product);
        const { average, totalRatings } = calculateAverageRating(product.Ratings);
        const wishlistItem = {
            productId: product.documentId,
            name: product.Name,
            image: product.Images[0]?.URL,
            originalPrice,
            finalPrice,
            averageRating: average,
            totalRatings
        };
        if (isWishlisted) {
            Alert.alert("Remove from Wishlist", "Are you sure?", [
                { text: "Cancel", style: "cancel" },
                { text: "OK", onPress: () => dispatch(removeFromWishlist({ productId: product.documentId })) },
            ]);
        } else {
            dispatch(addToWishlist(wishlistItem));
            showMessage({ message: `${product.Name} added to wishlist!`, type: "success" });
        }
    };

    const updateCurrentSlideIndex = (e) => {
        const contentOffsetX = e.nativeEvent.contentOffset.x;
        const currentIndex = Math.round(contentOffsetX / width);
        setCurrentSlideIndex(currentIndex);
    };

    // --- Render Functions ---
    const renderHeader = () => <components.Header goBack={true} bag={true} />;

    const renderCarousel = () => (
        <View style={styles.carouselContainer}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={updateCurrentSlideIndex}>
                {product.Images.map((img, index) => (
                    <TouchableOpacity key={index} activeOpacity={0.9} onPress={() => setImageModalVisible(true)}>
                        <components.ImageItem item={{ image: img.URL }} containerStyle={{ width, height: 450 }} resizeMode="contain" />
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <View style={styles.indicatorContainer}>
                {product.Images.map((_, index) => (
                    <View key={index} style={[styles.dot, currentSlideIndex === index && styles.dotActive]} />
                ))}
            </View>
        </View>
    );

    const renderProductInfo = () => {
        const finalPrice = getActivePrice(product);
        const originalPrice = getOriginalPrice(product);
        const { average, totalRatings } = calculateAverageRating(product.Ratings);

        return (
            <View style={styles.infoSection}>
                <View style={styles.line} />
                <View style={{ paddingHorizontal: 20 }}>
                    <View style={styles.infoHeader}>
                        <Text style={styles.productName}>{product.Name}</Text>
                        <TouchableOpacity onPress={handleWishlistToggle}>
                            <svg.ProductLikeSvg fillColor={isWishlisted ? theme.COLORS.accent : theme.COLORS.transparent} strokeColor={isWishlisted ? theme.COLORS.accent : theme.COLORS.gray1} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => navigation.navigate("Reviews", { reviews: product.Reviews })} style={styles.ratingContainer}>
                        <svg.RatingSvg rating={average} />
                        <Text style={styles.ratingText}>({totalRatings} reviews)</Text>
                    </TouchableOpacity>

                    <View style={styles.priceAndQuantityContainer}>
                        <View>
                            {originalPrice && (
                                <Text style={styles.oldPrice}>
                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(originalPrice)}
                                </Text>
                            )}
                            <Text style={styles.finalPrice}>
                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(finalPrice)}
                            </Text>
                        </View>
                        <View style={styles.quantityControl}>
                            <TouchableOpacity onPress={() => handleQuantityChange(-1)} style={styles.quantityButton}>
                                <svg.MinusSvg />
                            </TouchableOpacity>
                            <Text style={styles.quantityText}>{quantity}</Text>
                            <TouchableOpacity onPress={() => handleQuantityChange(1)} style={styles.quantityButton}>
                                <svg.PlusSvg />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Color</Text>
                    <View style={styles.selectorContainer}>
                        {availableColors.map(color => (
                            <TouchableOpacity key={color.Name} style={styles.colorChip} onPress={() => handleColorSelect(color)}>
                                <ImageBackground
                                    source={{ uri: color.Thumb }} 
                                    style={[styles.colorSwatch, selectedColor?.Name === color.Name && styles.colorSwatchActive]}
                                    imageStyle={styles.colorSwatchImage}
                                />
                                <Text style={styles.colorNameTextBelow}>{color.Name}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.sectionTitle}>Size</Text>
                    <View style={styles.selectorContainer}>
                        {availableSizes.map(size => (
                            <TouchableOpacity
                                key={size.Name}
                                style={[styles.selectorChip, selectedSize?.Name === size.Name && styles.selectorChipActive]}
                                onPress={() => handleSizeSelect(size)}
                            >
                                <Text style={[styles.selectorText, selectedSize?.Name === size.Name && styles.selectorTextActive]}>{size.Name}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.descriptionText}>{product.Description || "No description available."}</Text>

                    <components.Button
                        title="+ Add to cart"
                        onPress={handleAddToCart}
                        containerStyle={{ marginVertical: 40 }}
                        disabled={!selectedVariant}
                    />
                </View>
            </View>
        );
    };

    if (isLoading) return <SafeAreaView style={styles.centered}><ActivityIndicator size="large" /></SafeAreaView>;
    if (!product) return <SafeAreaView style={styles.centered}><Text>Product not found.</Text></SafeAreaView>;

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            <ScrollView showsVerticalScrollIndicator={false}>
                {renderCarousel()}
                {renderProductInfo()}
                <Reviews productId={product.documentId} />
            </ScrollView>
            <ImageModal
                visible={isImageModalVisible}
                imageUrl={product.Images[currentSlideIndex]?.URL}
                onClose={() => setImageModalVisible(false)}
            />
        </SafeAreaView>
    );
};

// --- Styles ---
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.COLORS.white },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    carouselContainer: { marginTop: 17 },
    indicatorContainer: { flexDirection: 'row', justifyContent: 'center', marginVertical: 20 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.COLORS.lightGray, marginHorizontal: 4 },
    dotActive: { width: 22, backgroundColor: theme.COLORS.black },
    line: { width: '100%', height: 1, backgroundColor: theme.COLORS.lightBlue1, marginBottom: 30 },
    infoSection: {},
    infoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    productName: { fontSize: 24, fontWeight: '700' },
    ratingContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
    ratingText: { color: theme.COLORS.gray1, marginLeft: 8 },
    priceAndQuantityContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    finalPrice: { fontWeight: '700', fontSize: 24, color: theme.COLORS.black },
    oldPrice: {
        fontSize: 16,
        color: theme.COLORS.gray1,
        textDecorationLine: 'line-through',
    },
    quantityControl: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.COLORS.lightBlue1, borderRadius: 50 },
    quantityButton: { padding: 18 },
    quantityText: { fontWeight: '600', fontSize: 14, paddingHorizontal: 10 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: theme.COLORS.black, marginTop: 15, marginBottom: 14 },
    selectorContainer: { flexDirection: 'row', flexWrap: 'wrap' },
    selectorChip: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 50, borderWidth: 1, borderColor: theme.COLORS.lightBlue1, marginRight: 10, marginBottom: 10 },
    selectorChipActive: { backgroundColor: theme.COLORS.black, borderColor: theme.COLORS.black },
    selectorText: { fontWeight: '600', color: theme.COLORS.black, textTransform: 'uppercase', fontSize: 12 },
    selectorTextActive: { color: theme.COLORS.white },
    descriptionText: { fontSize: 16, color: theme.COLORS.gray1, lineHeight: 24 },
    colorChip: {
        alignItems: 'center',
        marginRight: 20,
        width: 60,
    },
    colorSwatch: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginBottom: 6,
    },
    colorSwatchActive: {
        transform: [{ scale: 1.1 }],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    colorSwatchImage: {
        borderRadius: 22,
    },
    colorNameTextBelow: {
        fontSize: 12,
        color: theme.COLORS.gray1,
        textAlign: 'center',
    },
});

export default ProductScreen;