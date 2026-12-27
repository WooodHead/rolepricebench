/**
 * RolePriceBench 三套真实多角色阶梯价表预设（五金紧固件、沙龙补充装、精品咖啡豆批量）与示例 CSV。
 */
export const ROLE_PRESETS = [
  {
    id: 'hardware-box',
    labelEn: 'Hardware Fastener Box',
    labelZh: '五金紧固件整盒',
    spec: {
      sku: 'HW-SS-BOLT100',
      title: 'Stainless Anchor Bolt Box',
      msrp: 48,
      unitCogs: 18,
      mapFloor: 38,
      qtyBreaks: [1, 10, 25, 100],
      testRoleId: 'wholesale',
      testQty: 25,
      roles: [
        { id: 'retail', labelEn: 'Retail', labelZh: '零售客', prices: [48.0, 44.0, 41.0, 38.5] },
        { id: 'vip', labelEn: 'VIP', labelZh: '会员价', prices: [43.0, 40.5, 39.0, 38.0] },
        { id: 'wholesale', labelEn: 'Wholesale', labelZh: '批发商', prices: [35.0, 31.5, 29.0, 26.5] },
        { id: 'distributor', labelEn: 'Distributor', labelZh: '总代商', prices: [28.5, 26.0, 24.5, 22.8] },
      ],
    },
  },
  {
    id: 'salon-refill',
    labelEn: 'Salon Bottle Refill',
    labelZh: '沙龙洗护补充装',
    spec: {
      sku: 'SLN-SHP-1L',
      title: 'Botanical Shampoo 1L Refill',
      msrp: 42,
      unitCogs: 14.5,
      mapFloor: 34,
      qtyBreaks: [1, 12, 36, 96],
      testRoleId: 'vip',
      testQty: 12,
      roles: [
        { id: 'retail', labelEn: 'Retail', labelZh: '零售客', prices: [42.0, 39.0, 36.5, 34.5] },
        { id: 'vip', labelEn: 'VIP', labelZh: '会员价', prices: [38.0, 36.0, 35.0, 34.0] },
        { id: 'wholesale', labelEn: 'Wholesale', labelZh: '批发商', prices: [29.5, 26.5, 24.0, 22.0] },
        { id: 'distributor', labelEn: 'Distributor', labelZh: '总代商', prices: [23.5, 21.5, 20.0, 18.8] },
      ],
    },
  },
  {
    id: 'coffee-bulk',
    labelEn: 'Specialty Coffee Bulk',
    labelZh: '精品咖啡批量装',
    spec: {
      sku: 'COF-BLK-2LB',
      title: 'Single-Origin 2 lb Bag',
      msrp: 36,
      unitCogs: 13.0,
      mapFloor: 29,
      qtyBreaks: [1, 8, 24, 60],
      testRoleId: 'retail',
      testQty: 8,
      roles: [
        { id: 'retail', labelEn: 'Retail', labelZh: '零售客', prices: [36.0, 33.0, 31.0, 29.5] },
        { id: 'vip', labelEn: 'VIP', labelZh: '会员价', prices: [33.0, 30.8, 29.8, 29.0] },
        { id: 'wholesale', labelEn: 'Wholesale', labelZh: '批发商', prices: [26.0, 23.8, 22.0, 20.2] },
        { id: 'distributor', labelEn: 'Distributor', labelZh: '总代商', prices: [21.5, 19.8, 18.4, 17.2] },
      ],
    },
  },
];

export const CLEAN_ROLE_CSV = `sku,role,min_qty,unit_price,unit_cogs,map_floor
HW-SS-BOLT100,retail,1,48.00,18.00,38.00
HW-SS-BOLT100,retail,10,44.00,18.00,38.00
HW-SS-BOLT100,vip,1,43.00,18.00,38.00
HW-SS-BOLT100,vip,10,40.50,18.00,38.00
HW-SS-BOLT100,wholesale,1,35.00,18.00,38.00
HW-SS-BOLT100,wholesale,10,31.50,18.00,38.00
HW-SS-BOLT100,distributor,1,28.50,18.00,38.00
HW-SS-BOLT100,distributor,10,26.00,18.00,38.00`;

export const ISSUE_ROLE_CSV = `sku,role,min_qty,unit_price,unit_cogs,map_floor
HW-SS-BOLT100,retail,1,48.00,18.00,38.00
HW-SS-BOLT100,retail,10,50.00,18.00,38.00
HW-SS-BOLT100,vip,1,34.00,18.00,38.00
HW-SS-BOLT100,wholesale,1,36.00,18.00,38.00
HW-SS-BOLT100,wholesale,1,35.00,18.00,38.00
HW-SS-BOLT100,distributor,100,16.50,18.00,38.00
,retail,1,45.00,18.00,38.00
=CMD('bad'),retail,25,40.00,18.00,38.00`;
