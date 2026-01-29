import { useState, useEffect } from "react";
import { Card } from "../../components/common/Card";
import { Badge } from "../../components/common/Badge";
import { settingsService } from "../../services/settingsService";
import { SalesChannel } from "../../types/settings";
import { Facebook, Instagram, Globe, MessageCircle } from "lucide-react";

export function ChannelSettings() {
  const [channels, setChannels] = useState<SalesChannel[]>([]);

  useEffect(() => {
    setChannels(settingsService.getChannels());
  }, []);

  const getIcon = (platform: string) => {
    switch (platform) {
        case 'facebook': return <Facebook className="w-6 h-6 text-blue-600" />;
        case 'instagram': return <Instagram className="w-6 h-6 text-pink-600" />;
        case 'zalo': return <MessageCircle className="w-6 h-6 text-blue-500" />;
        default: return <Globe className="w-6 h-6 text-gray-600" />;
    }
  };

  const getPlatformName = (platform: string) => {
      return platform.charAt(0).toUpperCase() + platform.slice(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-gray-900">Kết nối kênh bán</h2>
        <p className="text-sm text-gray-500">Quản lý các tài khoản mạng xã hội và sàn TMĐT được kết nối</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {channels.map(channel => (
              <Card key={channel.id} className="p-6">
                  <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                          <div className="p-3 bg-gray-50 rounded-lg">
                              {getIcon(channel.platform)}
                          </div>
                          <div>
                              <h3 className="font-semibold text-gray-900">{channel.name}</h3>
                              <p className="text-sm text-gray-500">{getPlatformName(channel.platform)}</p>
                          </div>
                      </div>
                      <Badge variant={channel.status === 'active' ? 'success' : 'secondary'}>
                          {channel.status === 'active' ? 'Đã kết nối' : 'Ngắt kết nối'}
                      </Badge>
                  </div>
                  <div className="mt-4 pt-4 border-t text-xs text-gray-400">
                      Kết nối ngày: {new Date(channel.connectedAt).toLocaleDateString('vi-VN')}
                  </div>
              </Card>
          ))}
          
          {/* Add New Placeholder */}
          <button className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
              <div className="p-3 bg-white rounded-full shadow-sm mb-3">
                  <Globe className="w-6 h-6 text-gray-400" />
              </div>
              <span className="font-medium text-gray-900">Thêm kết nối mới</span>
              <span className="text-sm text-gray-500 mt-1">Facebook, Instagram, TikTok...</span>
          </button>
      </div>
    </div>
  );
}
