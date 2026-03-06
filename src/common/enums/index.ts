export enum Gender {
  MALE = 0,
  FEMALE = 1,
  OTHER = 2,
}

export enum DeviceTypeEnum {
  ANDROID = "android",
  IOS = "ios", 
  WEB = "web",
}

export enum DeviceTypeStringEnum {
  ANDROID = "ANDROID",
  IOS = "IOS",
  WEB = "WEB",
}

// Helper functions to convert between enum types
export const convertDeviceTypeToString = (deviceType: DeviceTypeEnum): DeviceTypeStringEnum => {
  switch (deviceType) {
    case DeviceTypeEnum.ANDROID:
      return DeviceTypeStringEnum.ANDROID;
    case DeviceTypeEnum.IOS:
      return DeviceTypeStringEnum.IOS;
    case DeviceTypeEnum.WEB:
      return DeviceTypeStringEnum.WEB;
    default:
      return DeviceTypeStringEnum.ANDROID;
  }
};

export const convertDeviceTypeToEnum = (deviceType: string): DeviceTypeEnum => {
  switch (deviceType.toUpperCase()) {
    case 'ANDROID':
      return DeviceTypeEnum.ANDROID;
    case 'IOS':
      return DeviceTypeEnum.IOS;
    case 'WEB':
      return DeviceTypeEnum.WEB;
    default:
      return DeviceTypeEnum.ANDROID;
  }
};
