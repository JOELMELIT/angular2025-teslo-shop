import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product.interface';
import { delay, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { User } from '@/auth/interfaces/user.interface';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({providedIn: 'root'})
export class ProductsService {

  private http = inject(HttpClient);

  // Manejo de cache
  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();


  getProducts(options: Options): Observable<ProductsResponse> {

    const { limit = 9, offset = 0, gender = '' } = options;

    //console.log(this.productsCache.entries());
    //console.log(this.productCache.entries());

    // Verifica si ya existe un observable cacheado para los parámetros actuales
    const key = `${limit}-${offset}-${gender}`; // 9-0-''
    if( this.productsCache.has(key) ) {
      /*return of({
          count:    52,
          pages:    6,
          products: [],
      })*/
     return of( this.productsCache.get(key)! );
    }


    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`,{
        params: {
          limit: limit,
          offset: offset,
          gender: gender,
        },
      })
      .pipe(
        //tap( (response) => console.log(response)),
        tap( (response) => this.productsCache.set(key, response)), // Guarda la respuesta en el cache
      );
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {

    if( this.productCache.has(idSlug) ) {
     return of( this.productCache.get(idSlug)! );
    }

    return this.http
      .get<Product>(`${baseUrl}/products/${idSlug}`)
      .pipe(
        delay(2000), // Simula un retraso de 2 segundo para la respuesta
        tap( (product) => this.productCache.set(idSlug, product)), // Guarda la respuesta en el cache
      );
  }

  getProductById(id: string): Observable<Product> {

    if(id === 'new') {
      return of( emptyProduct ); // Retorna un producto vacío para la creación de un nuevo producto
    }

    if( this.productCache.has(id) ) {
      return of( this.productCache.get(id)! );
    }

    return this.http
      .get<Product>(`${baseUrl}/products/${id}`)
      .pipe(
        tap( (product) => this.productCache.set(id, product)), // Guarda la respuesta en el cache
      );
  }

  // Este método se utiliza para actualizar un producto en el servidor.
  // Recibe un id de producto y un objeto parcial de tipo Product que contiene los campos que se desean actualizar.
  // Retorna un Observable que emite el producto actualizado.
  updateProduct(id: string, productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    console.log('Actualizando producto...');

    const currentImages = productLike.images ?? []; // Imágenes actuales del producto, si no hay, un array vacío

    // Encadenamiento de observables para subir las imágenes primero (si las hay) y luego actualizar el producto con las URLs de las imágenes subidas.
    return this.uploadImages(imageFileList)
      .pipe(
        // EL map espera a que el observable de uploadImages emita su valor (el array de nombres de imágenes subidas) y luego utiliza ese valor para crear un nuevo objeto productLike con las imágenes actuales más las nuevas imágenes subidas.
        map( (imageNames) => ({
          ...productLike,
          images: [
            ...currentImages,
            ...imageNames
          ]
        }) ),
        // EL switchMap espera a que el observable de uploadImages emita su valor (el array de nombres de imágenes subidas) y luego utiliza ese valor para crear un nuevo observable que realiza la petición http de actualización del producto.
        // El switchMap cancela la suscripción al observable anterior (uploadImages) y se suscribe al nuevo observable (la petición HTTP de actualización del producto).
        switchMap( (updatedProduct) =>
          this.http.patch<Product>(`${baseUrl}/products/${ id }`, updatedProduct)
        ),
        tap( (product) => this.UpdateProductCache(product) ) // Actualiza el cache con el producto actualizado
      )


    /*
    return this.http
      .patch<Product>(`${baseUrl}/products/${ id }`, productLike)
      .pipe(
        tap( (product) => this.UpdateProductCache(product) ) // Actualiza el cache con el producto actualizado
      );
    */
  }

  createProduct( productLike: Partial<Product>, imageFileList?: FileList ): Observable<Product> {

    console.log('Creando producto...');

    // Encadenamiento de observables para subir las imágenes primero (si las hay) y luego crear el producto con las URLs de las imágenes subidas.
    return this.uploadImages(imageFileList)
      .pipe(
        map( (imageNames) => ({
          ...productLike,
          images: [
            ...imageNames
          ]
        }) ),
        switchMap( (createProduct) =>
          this.http.post<Product>(`${baseUrl}/products`, createProduct)
        ),
        tap( (product) => this.UpdateProductCache(product) ) // Actualiza el cache con el producto actualizado
      )

    /*
    return this.http
      .post<Product>(`${baseUrl}/products`, productLike)
      .pipe(
        tap( (product) => this.UpdateProductCache(product) ) // Actualiza el cache con el producto actualizado
      );
      */
  }

  UpdateProductCache(product: Product) {
    const productId = product.id;
    // Actualiza el producto en el cache de productos individuales
    this.productCache.set(productId, product);

    // Actualiza el producto en el cache de listas de productos
    this.productsCache.forEach( (productResponse) => {
      productResponse.products = productResponse.products.map( (currentProduct) =>
        currentProduct.id === productId ? product : currentProduct
      );
    });
    console.log('Caché actualizado');
  }


  // Tome un  fileList y lo sube al servidor, retornando un Observable con un array de strings que representan las URLs de las imágenes subidas.
  uploadImages(images?: FileList): Observable<string[]> {
    if( !images ) return of([]); // Si no hay imágenes, retorna un observable con un array vacío

    const uploadObservables = Array.from(images).map( (imageFile) =>
      this.uploadImage(imageFile)
    ); // Mapea cada archivo a un observable de uploadImage y crea un array de observables

    return forkJoin(uploadObservables) // Usa forkJoin para combinar todos los observables en uno solo que emite un array con los resultados cuando todos hayan completado, es igual a usar un Promise.all
      .pipe(
        tap( (imageNames) => console.log({ imageNames }) ) // Loguea los nombres de las imágenes subidas
      );
  }

  uploadImage(imageFile: File): Observable<string> {

    const formData = new FormData(); // Crea un objeto FormData para enviar el archivo como multipart/form-data
    formData.append('file', imageFile); // Agrega el archivo al FormData con la clave 'file'

    // Llama al endpoint de subida de archivos del backend y mapea la respuesta para retornar solo el nombre del archivo subido
    return this.http.post<{fileName: string}>(`${baseUrl}/files/product`, formData)
      .pipe(
        map( (response) => response.fileName ) // Mapea la respuesta para retornar solo el nombre del archivo subido
      );
  }


}
