import "../workspace-dashboard.css";
import { publicMetadata } from '../seo';
import {publicToolCount} from '../../components/tool-presentation';
import ToolDirectory from '../../components/ToolDirectory';

export const metadata = publicMetadata('/tools/', 'Free catalog tools', 'Free catalog engineering tools for CSV, XLSX, identity, supplier costs, schema drift, catalog quality and product variants.');
export default function Page(){return <><header className="page-head directory-head"><h1>{publicToolCount} free tools.</h1><p className="lead">Local processing. No account required.</p></header><ToolDirectory/></>}
