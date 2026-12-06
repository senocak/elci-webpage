/**
 * @typedef {object} FeatureSlide
 * @property {string} id
 * @property {string} image
 * @property {'#EAF2FF' | '#FFF8E1' | '#EBF8FC' | '#EEF2FF'} pastelBg
 * @property {string=} shortcut
 * @property {{tabLabel: string, title: string, description: string}} tr
 * @property {{tabLabel: string, title: string, description: string}} en
 */

/** @type {FeatureSlide[]} */
export const screenshots = [
  {
    id: 'request', image: './assets/screens/request-tr.webp', pastelBg: '#EAF2FF',
    tr: { tabLabel: 'İstek', title: 'İstek çalışma alanı', description: 'HTTP isteğini oluşturun, gönderin ve yanıtını aynı çalışma alanında inceleyin.' },
    en: { tabLabel: 'Requests', title: 'Request workbench', description: 'Build and send an HTTP request, then inspect its response in the same workspace.' }
  },
  {
    id: 'collections', image: './assets/screens/collections-tr.webp', pastelBg: '#FFF8E1',
    tr: { tabLabel: 'Koleksiyonlar', title: 'Düzenli koleksiyonlar', description: 'İstekleri ekip ve projelere göre düzenleyin; koleksiyon ağacında hızla bulun.' },
    en: { tabLabel: 'Collections', title: 'Organized collections', description: 'Group requests by team or project, then find them quickly in the collection tree.' }
  },
  {
    id: 'environment', image: './assets/screens/environment-tr.webp', pastelBg: '#EBF8FC',
    tr: { tabLabel: 'Ortamlar', title: 'Ortam değişkenleri', description: 'Yerel ortam değerlerini yönetin ve değişkenleri isteklerinizde kullanın.' },
    en: { tabLabel: 'Environments', title: 'Environment variables', description: 'Manage local environment values and use variables in your requests.' }
  },
  {
    id: 'workspaces', image: './assets/screens/workspaces-tr.webp', pastelBg: '#EEF2FF',
    tr: { tabLabel: 'Çalışma alanları', title: 'Ayrı çalışma alanları', description: 'Projelerinizi ve çalışma bağlamlarınızı birbirinden ayrı tutun.' },
    en: { tabLabel: 'Workspaces', title: 'Separate workspaces', description: 'Keep projects and working contexts separate from one another.' }
  },
  {
    id: 'tests', image: './assets/screens/tests-tr.webp', pastelBg: '#EAF2FF',
    tr: { tabLabel: 'Testler', title: 'Yanıt testleri', description: 'Yanıt doğrulamalarını çalıştırın ve sonuçları isteğin yanında görün.' },
    en: { tabLabel: 'Tests', title: 'Response tests', description: 'Run response assertions and see the results beside the request.' }
  },
  {
    id: 'auth', image: './assets/screens/auth-tr.webp', pastelBg: '#FFF8E1',
    tr: { tabLabel: 'Kimlik doğrulama', title: 'Kimlik doğrulama seçenekleri', description: 'İsteklerinize uygun kimlik doğrulama bilgilerini tek bir yerde yönetin.' },
    en: { tabLabel: 'Authentication', title: 'Authentication options', description: 'Manage the authentication details your requests need in one place.' }
  },
  {
    id: 'docs', image: './assets/screens/docs-tr.webp', pastelBg: '#EBF8FC',
    tr: { tabLabel: 'Dokümantasyon', title: 'İsteğe bağlı dokümantasyon', description: 'İsteklerin amacını ve kullanım notlarını koleksiyonlarınızla birlikte saklayın.' },
    en: { tabLabel: 'Documentation', title: 'Request documentation', description: 'Keep request context and usage notes alongside your collections.' }
  },
  {
    id: 'graphql', image: './assets/screens/graphql-tr.webp', pastelBg: '#EEF2FF',
    tr: { tabLabel: 'GraphQL', title: 'GraphQL istekleri', description: 'Sorguları ve değişkenleri düzenleyip GraphQL uç noktalarına gönderin.' },
    en: { tabLabel: 'GraphQL', title: 'GraphQL requests', description: 'Compose queries and variables, then send them to GraphQL endpoints.' }
  },
  {
    id: 'grpc', image: './assets/screens/grpc-tr.webp', pastelBg: '#EAF2FF',
    tr: { tabLabel: 'gRPC', title: 'gRPC servisleri', description: 'gRPC servis çağrılarını ve istek gövdelerini aynı istemcide deneyin.' },
    en: { tabLabel: 'gRPC', title: 'gRPC services', description: 'Explore gRPC service calls and request bodies in the same client.' }
  },
  {
    id: 'imports', image: './assets/screens/imports-tr.webp', pastelBg: '#FFF8E1',
    tr: { tabLabel: 'İçe aktarma', title: 'API tanımlarını içe aktarın', description: 'Mevcut API tanımlarınızı içe alıp isteklerle çalışmaya devam edin.' },
    en: { tabLabel: 'Imports', title: 'Import API definitions', description: 'Bring in existing API definitions and continue working with their requests.' }
  },
  {
    id: 'mock', image: './assets/screens/mock-tr.webp', pastelBg: '#EBF8FC',
    tr: { tabLabel: 'Mock sunucusu', title: 'Mock yanıtları', description: 'Geliştirme sırasında örnek yanıtlarla istemci akışlarını deneyin.' },
    en: { tabLabel: 'Mock server', title: 'Mock responses', description: 'Try client workflows with sample responses during development.' }
  },
  {
    id: 'performance', image: './assets/screens/performance-tr.webp', pastelBg: '#EEF2FF',
    tr: { tabLabel: 'Performans', title: 'İstek performansı', description: 'Yanıt sürelerini inceleyin ve isteklerin davranışını ölçün.' },
    en: { tabLabel: 'Performance', title: 'Request performance', description: 'Inspect response times and measure how requests behave.' }
  },
  {
    id: 'realtime', image: './assets/screens/realtime-tr.webp', pastelBg: '#EAF2FF',
    tr: { tabLabel: 'Gerçek zamanlı', title: 'Gerçek zamanlı bağlantılar', description: 'Canlı bağlantı akışlarını ve mesajları çalışma alanından izleyin.' },
    en: { tabLabel: 'Realtime', title: 'Realtime connections', description: 'Inspect live connection flows and messages from the workspace.' }
  },
  {
    id: 'runner', image: './assets/screens/runner-tr.webp', pastelBg: '#FFF8E1',
    tr: { tabLabel: 'Çalıştırıcı', title: 'İstek koleksiyonu çalıştırıcısı', description: 'Bir koleksiyondaki istekleri sırayla çalıştırıp akışı doğrulayın.' },
    en: { tabLabel: 'Runner', title: 'Collection runner', description: 'Run collection requests in sequence and verify the workflow.' }
  },
  {
    id: 'scripts', image: './assets/screens/scripts-tr.webp', pastelBg: '#EBF8FC',
    tr: { tabLabel: 'Betikler', title: 'İstek betikleri', description: 'İstek öncesi ve sonrası betiklerle tekrar eden işleri otomatikleştirin.' },
    en: { tabLabel: 'Scripts', title: 'Request scripts', description: 'Automate repeatable work with pre-request and post-response scripts.' }
  },
  {
    id: 'spec', image: './assets/screens/spec-tr.webp', pastelBg: '#EEF2FF',
    tr: { tabLabel: 'API tanımı', title: 'API tanımlarını inceleyin', description: 'API şemasını okuyun ve tanımlı uç noktaları kolayca bulun.' },
    en: { tabLabel: 'API schema', title: 'Inspect API schemas', description: 'Read an API schema and find its defined endpoints.' }
  },
  {
    id: 'transport', image: './assets/screens/transport-tr.webp', pastelBg: '#EAF2FF',
    tr: { tabLabel: 'Taşıma', title: 'İstek taşıma seçenekleri', description: 'İstemci ve taşıma tercihlerini ihtiyacınıza göre yapılandırın.' },
    en: { tabLabel: 'Transport', title: 'Request transport options', description: 'Configure client and transport preferences for your workflow.' }
  }
]